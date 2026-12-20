import { useEffect, useRef, useMemo } from "react";
import YouTube from "react-youtube";

export default function VideoPlayer({
    video,
    startAt = 0,
    onVideoPlay,
    onProgress,
    onVideoEnd
}) {
    const playerRef = useRef(null);
    const intervalRef = useRef(null);

    const recordedRef = useRef(false);
    const historyReadyRef = useRef(false);
    const recordingRef = useRef(false);
    const mountedRef = useRef(true);

    const callbacksRef = useRef({
        onVideoPlay,
        onProgress,
        onVideoEnd
    });

    useEffect(() => {
        callbacksRef.current = {
            onVideoPlay,
            onProgress,
            onVideoEnd
        };
    }, [onVideoPlay, onProgress, onVideoEnd]);

    // Stop progress tracking

    const stopTracking = () => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    };

    // Save playback progress

    const saveProgress = (ended = false) => {
        const player = playerRef.current;

        if (!player || !historyReadyRef.current) return;

        try {
            const progress = player.getCurrentTime();
            const duration = player.getDuration();

            if (
                !Number.isFinite(progress) ||
                !Number.isFinite(duration) ||
                duration <= 0
            ) return;

            callbacksRef.current.onProgress?.({
                videoId: video.videoId,
                progress: ended
                    ? Math.ceil(duration)
                    : Math.floor(progress),
                duration: Math.ceil(duration),
                ended
            });

        } catch (error) {
            console.error("Progress tracking failed:", error);
        }
    };

    // Player ready

    const handleReady = (event) => {
        playerRef.current = event.target;
    };

    // Video playing

    const handlePlay = async (event) => {
        playerRef.current = event.target;

        if (
            !recordedRef.current &&
            !recordingRef.current
        ) {
            recordingRef.current = true;

            try {
                const videoData =
                    event.target.getVideoData?.();

                const result =
                    await callbacksRef.current.onVideoPlay?.({
                        videoId: video.videoId,

                        title:
                            videoData?.title ||
                            video.title ||
                            "YouTube Video",

                        duration:
                            event.target.getDuration() || 0
                    });

                if (!mountedRef.current) return;

                recordedRef.current = result === true;
                historyReadyRef.current = result === true;

            } catch (error) {
                console.error("History recording failed:", error);

            } finally {
                recordingRef.current = false;
            }
        }

        if (!mountedRef.current) return;

        stopTracking();

        if (
            historyReadyRef.current &&
            playerRef.current?.getPlayerState() === 1
        ) {
            intervalRef.current = setInterval(() => {
                saveProgress();
            }, 15000);
        }
    };

    // Video paused

    const handlePause = () => {
        stopTracking();
        saveProgress();
    };

    // Video completed

    const handleEnd = () => {
        stopTracking();

        saveProgress(true);

        callbacksRef.current.onVideoEnd?.();
    };

    // Player error

    const handleError = (event) => {
        stopTracking();

        console.error(
            "YouTube Player Error:",
            event.data
        );
    };

    // Cleanup

    useEffect(() => {
        mountedRef.current = true;

        return () => {
            mountedRef.current = false;

            stopTracking();

            playerRef.current = null;
        };
    }, []);

    // YouTube player configuration

    const opts = useMemo(() => ({
        width: "100%",
        height: "100%",

        playerVars: {
            autoplay: 1,
            playsinline: 1,
            rel: 0,

            start: Math.max(
                0,
                Math.floor(startAt)
            )
        }

    }), [startAt]);

    if (!video) return null;

    return (
        <div className="w-full min-w-0">

            <div className="w-full aspect-video
                            bg-black rounded-xl
                            overflow-hidden">

                <YouTube
                    videoId={video.videoId}
                    opts={opts}
                    onReady={handleReady}
                    onPlay={handlePlay}
                    onPause={handlePause}
                    onEnd={handleEnd}
                    onError={handleError}
                    className="w-full h-full"
                    iframeClassName="w-full h-full"
                />

            </div>

        </div>
    );
}