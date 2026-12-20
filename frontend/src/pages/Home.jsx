import { useState, useEffect, useRef } from "react";

import {
    useSearchParams,
    useNavigate
} from "react-router-dom";

import {
    CirclePlay,
    Link2,
    LoaderCircle,
    RotateCcw,
    ListPlus,
    SkipBack,
    SkipForward,
    ListVideo,
    ExternalLink
} from "lucide-react";

import toast from "react-hot-toast";

import VideoPlayer from "../components/VideoPlayer";
import YouTubePlaylistPlayer from "../components/YouTubePlaylistPlayer";
import ContinueWatching from "../components/ContinueWatching";
import SaveToPlaylist from "../components/playlist/SaveToPlaylist";

import { processVideoAPI } from "../services/videoApi";

import {
    addHistoryAPI,
    updateProgressAPI,
    getVideoProgressAPI
} from "../services/historyApi";

import { getPlaylistAPI } from "../services/playlistApi";

import useAuth from "../hooks/useAuth";
import { formatTime } from "../utils/formatTime";


export default function Home() {

    const navigate = useNavigate();

    const [searchParams, setSearchParams] =
        useSearchParams();

    const { isAuthenticated, user } = useAuth();

    // ==========================================
    // STATES
    // ==========================================

    const [url, setUrl] = useState("");

    const [video, setVideo] = useState(null);

    const [youtubePlaylist, setYoutubePlaylist] =
        useState(null);

    const [loading, setLoading] = useState(false);

    const [playerKey, setPlayerKey] = useState(0);

    const [startAt, setStartAt] = useState(0);

    const [videoMetadata, setVideoMetadata] =
        useState(null);

    const [refreshKey, setRefreshKey] = useState(0);

    const [saveModalOpen, setSaveModalOpen] =
        useState(false);

    const [activePlaylist, setActivePlaylist] =
        useState(null);


    // ==========================================
    // REFERENCES
    // ==========================================

    const requestRef = useRef(0);

    const progressQueueRef = useRef(
        Promise.resolve()
    );

    const currentUserRef = useRef(user?._id);

    currentUserRef.current = user?._id;


    // ==========================================
    // URL PARAMETERS
    // ==========================================

    const requestedVideoId = searchParams.get("v");

    const playlistId = searchParams.get("playlist");

    const youtubePlaylistId =
        searchParams.get("list");


    // ==========================================
    // GET SAVED PLAYBACK POSITION
    // ==========================================

    const getResumePosition = async (videoId) => {

        if (!isAuthenticated) return 0;

        try {

            const response =
                await getVideoProgressAPI(videoId);

            const data = response.data;

            if (data.isCompleted) return 0;

            return data.progress || 0;

        } catch (error) {

            console.error(
                "Unable to fetch saved progress:",
                error
            );

            return 0;
        }
    };


    // ==========================================
    // LOAD VIDEO OR YOUTUBE PLAYLIST FROM URL
    // ==========================================

    useEffect(() => {

        const requestId = ++requestRef.current;

        const loadContent = async () => {

            setSaveModalOpen(false);

            setVideoMetadata(null);


            // DIRECT YOUTUBE PLAYLIST

            if (youtubePlaylistId) {

                if (
                    !/^[a-zA-Z0-9_-]{2,150}$/.test(
                        youtubePlaylistId
                    )
                ) {

                    setVideo(null);
                    setYoutubePlaylist(null);
                    setLoading(false);

                    toast.error("Invalid playlist ID");

                    return;
                }

                const playlistUrl =
                    `https://www.youtube.com/playlist?list=${youtubePlaylistId}`;

                setVideo(null);

                setActivePlaylist(null);

                setStartAt(0);

                setUrl(playlistUrl);

                setYoutubePlaylist({

                    type: "playlist",

                    playlistId: youtubePlaylistId,

                    playlistUrl,

                    embedUrl:
                        `https://www.youtube.com/embed/videoseries?list=${youtubePlaylistId}`

                });

                setPlayerKey(prev => prev + 1);

                setLoading(false);

                return;
            }


            // NO VIDEO SELECTED

            if (
                !requestedVideoId ||
                !/^[a-zA-Z0-9_-]{11}$/.test(
                    requestedVideoId
                )
            ) {

                setVideo(null);

                setYoutubePlaylist(null);

                setStartAt(0);

                setLoading(false);

                return;
            }


            // INDIVIDUAL VIDEO

            setLoading(true);

            setYoutubePlaylist(null);

            setVideo(null);

            const videoUrl =
                `https://www.youtube.com/watch?v=${requestedVideoId}`;

            const resumePosition =
                await getResumePosition(requestedVideoId);

            if (requestId !== requestRef.current) return;

            setUrl(videoUrl);

            setStartAt(resumePosition);

            setVideo({

                type: "video",

                videoId: requestedVideoId,

                videoUrl,

                embedUrl:
                    `https://www.youtube.com/embed/${requestedVideoId}`,

                thumbnail:
                    `https://i.ytimg.com/vi/${requestedVideoId}/hqdefault.jpg`

            });

            setPlayerKey(prev => prev + 1);

            setLoading(false);
        };

        loadContent();

        return () => {
            requestRef.current++;
        };

    }, [
        requestedVideoId,
        youtubePlaylistId,
        isAuthenticated,
        user?._id
    ]);


    // ==========================================
    // FETCH CUSTOM PLAYLIST
    // ==========================================

    useEffect(() => {

        let active = true;

        setActivePlaylist(null);

        if (
            !playlistId ||
            !isAuthenticated ||
            youtubePlaylistId
        ) return;

        getPlaylistAPI(playlistId)

            .then(response => {

                if (active) {

                    setActivePlaylist(response.data);
                }
            })

            .catch(error => {

                console.error(
                    "Playlist loading failed:",
                    error
                );
            });

        return () => {
            active = false;
        };

    }, [
        playlistId,
        youtubePlaylistId,
        isAuthenticated,
        user?._id
    ]);


    // ==========================================
    // PROCESS YOUTUBE URL
    // ==========================================

    const handleSearch = async (e) => {

        e.preventDefault();

        if (!url.trim()) {

            return toast.error(
                "Enter a YouTube URL"
            );
        }

        const requestId = ++requestRef.current;

        try {

            setLoading(true);

            const response =
                await processVideoAPI(url.trim());

            if (
                requestId !== requestRef.current
            ) return;

            const videoData = response.data;


            // ==================================
            // DIRECT YOUTUBE PLAYLIST
            // ==================================

            if (videoData.type === "playlist") {

                if (!videoData.playlistId) {

                    throw new Error(
                        "Invalid YouTube playlist"
                    );
                }

                setVideo(null);

                setVideoMetadata(null);

                setActivePlaylist(null);

                setSaveModalOpen(false);

                setStartAt(0);


                // Same playlist: reload directly

                if (
                    youtubePlaylistId ===
                    videoData.playlistId
                ) {

                    setYoutubePlaylist(videoData);

                    setPlayerKey(prev => prev + 1);

                } else {

                    setSearchParams({

                        list: videoData.playlistId

                    });
                }

                toast.success(
                    "YouTube playlist loaded"
                );

                return;
            }


            // ==================================
            // INDIVIDUAL YOUTUBE VIDEO
            // ==================================

            if (!videoData.videoId) {

                throw new Error(
                    "Invalid YouTube video"
                );
            }

            setYoutubePlaylist(null);

            setVideoMetadata(null);

            setSaveModalOpen(false);


            // Same video: reload directly

            if (
                requestedVideoId === videoData.videoId &&
                !playlistId &&
                !youtubePlaylistId
            ) {

                const resumePosition =
                    await getResumePosition(
                        videoData.videoId
                    );

                if (
                    requestId !== requestRef.current
                ) return;

                setStartAt(resumePosition);

                setVideo(videoData);

                setPlayerKey(prev => prev + 1);

            } else {

                setSearchParams({

                    v: videoData.videoId

                });

                setActivePlaylist(null);
            }

            toast.success("Video loaded");

        } catch (error) {

            if (
                requestId === requestRef.current
            ) {

                toast.error(
                    error.response?.data?.message ||
                    error.message ||
                    "Unable to load video or playlist"
                );
            }

        } finally {

            if (
                requestId === requestRef.current
            ) {

                setLoading(false);
            }
        }
    };


    // ==========================================
    // SAVE WATCH HISTORY
    // ==========================================

    const handleVideoPlay = async (data) => {

        setVideoMetadata(data);

        if (!isAuthenticated) return false;

        try {

            await addHistoryAPI({

                videoId: data.videoId,

                title: data.title

            });

            return true;

        } catch (error) {

            console.error(
                "History save failed:",
                error
            );

            return false;
        }
    };


    // ==========================================
    // SAVE PLAYBACK PROGRESS
    // ==========================================

    const handleProgress = (data) => {

        if (!isAuthenticated || !user?._id) return;

        const ownerId = user._id;

        progressQueueRef.current =
            progressQueueRef.current

                .catch(() => {})

                .then(async () => {

                    if (
                        currentUserRef.current !== ownerId
                    ) return;

                    await updateProgressAPI(

                        data.videoId,

                        {
                            progress: data.progress,

                            duration: data.duration,

                            ended: data.ended
                        }

                    );

                    if (
                        currentUserRef.current === ownerId
                    ) {

                        setRefreshKey(prev => prev + 1);
                    }

                })

                .catch(error => {

                    console.error(
                        "Progress save failed:",
                        error
                    );

                });
    };


    // ==========================================
    // RESTART VIDEO
    // ==========================================

    const handleRestart = () => {

        setStartAt(0);

        setPlayerKey(prev => prev + 1);

        toast.success(
            "Playing from beginning"
        );
    };


    // ==========================================
    // CUSTOM PLAYLIST CURRENT INDEX
    // ==========================================

    const currentIndex =
        activePlaylist?.videos?.findIndex(

            item => item.videoId === video?.videoId

        ) ?? -1;


    // ==========================================
    // PLAY NEXT OR PREVIOUS VIDEO
    // ==========================================

    const playPlaylistVideo = (index) => {

        const nextVideo =
            activePlaylist?.videos?.[index];

        if (!nextVideo) return;

        setSearchParams({

            v: nextVideo.videoId,

            playlist: activePlaylist._id

        });
    };


    // ==========================================
    // AUTOMATIC NEXT VIDEO
    // ==========================================

    const handleVideoEnd = () => {

        if (
            !activePlaylist ||
            currentIndex < 0
        ) return;

        if (
            currentIndex + 1 <
            activePlaylist.videos.length
        ) {

            playPlaylistVideo(currentIndex + 1);

        } else {

            toast.success(
                "Playlist completed!"
            );
        }
    };


    // ==========================================
    // SAVE VIDEO TO PLAYLIST
    // ==========================================

    const handleSaveToPlaylist = () => {

        if (!isAuthenticated) {

            navigate("/login", {

                state: {

                    from: {

                        pathname: "/",

                        search:
                            `?${searchParams.toString()}`

                    }
                }

            });

            return;
        }

        setSaveModalOpen(true);
    };


    // ==========================================
    // CURRENT VIDEO DETAILS
    // ==========================================

    const currentVideo = video

        ? {

            ...video,

            ...(videoMetadata?.videoId === video.videoId
                ? videoMetadata
                : {})

        }

        : null;


    // ==========================================
    // JSX
    // ==========================================

    return (

        <div className="w-full min-w-0
                        max-w-7xl mx-auto
                        p-4 md:p-8">


            {/* =================================
                HEADING
            ================================= */}

            <div className="mb-8">

                <h1 className="text-3xl md:text-5xl
                               font-bold tracking-tight">

                    Watch. Focus.

                    <span className="text-red-500">

                        {" "}Learn.

                    </span>

                </h1>

                <p className="text-neutral-400
                              text-sm md:text-base mt-3">

                    Your personal video workspace.

                </p>

            </div>


            {/* =================================
                SEARCH FORM
            ================================= */}

            <form
                onSubmit={handleSearch}
                className="flex flex-col
                           sm:flex-row gap-3 mb-4"
            >

                <div className="flex items-center
                                gap-3 flex-1 min-w-0
                                bg-neutral-900
                                border border-neutral-800
                                rounded-xl px-4
                                focus-within:border-red-500">

                    <Link2
                        size={20}
                        className="text-neutral-400 shrink-0"
                    />

                    <input
                        type="url"
                        value={url}
                        onChange={e =>
                            setUrl(e.target.value)
                        }
                        placeholder="Paste YouTube video or playlist URL..."
                        className="w-full min-w-0
                                   bg-transparent
                                   outline-none py-4 text-sm"
                        required
                    />

                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="bg-red-600
                               hover:bg-red-700
                               px-6 py-4 rounded-xl
                               font-semibold flex
                               items-center justify-center
                               gap-2 disabled:opacity-50
                               shrink-0"
                >

                    {loading ? (

                        <LoaderCircle
                            size={20}
                            className="animate-spin"
                        />

                    ) : (

                        <CirclePlay size={20} />

                    )}

                    {loading
                        ? "Loading..."
                        : "Watch"}

                </button>

            </form>


            {/* Supported URL Types */}

            <div className="flex flex-wrap items-center
                            gap-2 mb-8">

                <span className="px-3 py-1.5
                                 bg-neutral-900
                                 border border-neutral-800
                                 rounded-full text-xs
                                 text-neutral-400">

                    YouTube Videos

                </span>

                <span className="px-3 py-1.5
                                 bg-neutral-900
                                 border border-neutral-800
                                 rounded-full text-xs
                                 text-neutral-400">

                    YouTube Shorts

                </span>

                <span className="px-3 py-1.5
                                 bg-neutral-900
                                 border border-neutral-800
                                 rounded-full text-xs
                                 text-neutral-400">

                    YouTube Playlists

                </span>

            </div>


            {/* =================================
                DIRECT YOUTUBE PLAYLIST PLAYER
            ================================= */}

            {youtubePlaylist ? (

                <div className="w-full min-w-0">

                    {/* Playlist Header */}

                    <div className="flex flex-wrap
                                    items-center
                                    justify-between
                                    gap-3 mb-5">

                        <div className="flex items-center
                                        gap-3 min-w-0">

                            <div className="w-12 h-12
                                            bg-red-500/10
                                            rounded-xl
                                            flex items-center
                                            justify-center
                                            shrink-0">

                                <ListVideo
                                    size={25}
                                    className="text-red-500"
                                />

                            </div>

                            <div className="min-w-0">

                                <h2 className="font-semibold
                                               text-lg">

                                    YouTube Playlist

                                </h2>

                                <p className="text-xs
                                              text-neutral-400
                                              mt-1">

                                    Direct playlist playback

                                </p>

                            </div>

                        </div>

                        <a
                            href={youtubePlaylist.playlistUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center
                                       gap-2 text-sm
                                       text-neutral-400
                                       hover:text-white"
                        >

                            <ExternalLink size={16} />

                            Open in YouTube

                        </a>

                    </div>


                    {/* YouTube Playlist Player */}

                    <YouTubePlaylistPlayer

                        key={`${youtubePlaylist.playlistId}-${playerKey}`}

                        playlistId={
                            youtubePlaylist.playlistId
                        }

                    />

                </div>


            /* =================================
               INDIVIDUAL VIDEO PLAYER
            ================================= */

            ) : video ? (

                <>


                    {/* Resume Banner */}

                    {startAt > 0 && (

                        <div className="flex flex-wrap
                                        items-center
                                        justify-between
                                        gap-3 mb-4 p-3
                                        bg-neutral-900
                                        border border-neutral-800
                                        rounded-xl">

                            <p className="text-sm
                                          text-neutral-400">

                                Resuming from

                                <span className="text-white
                                                 font-semibold
                                                 ml-2">

                                    {formatTime(startAt)}

                                </span>

                            </p>

                            <button
                                onClick={handleRestart}
                                className="flex items-center
                                           gap-2 text-sm
                                           text-red-500"
                            >

                                <RotateCcw size={16} />

                                Start Over

                            </button>

                        </div>

                    )}


                    {/* Video Player */}

                    <VideoPlayer

                        key={`${user?._id || "guest"}-${video.videoId}-${playerKey}`}

                        video={video}

                        startAt={startAt}

                        onVideoPlay={handleVideoPlay}

                        onProgress={handleProgress}

                        onVideoEnd={handleVideoEnd}

                    />


                    {/* Video Information */}

                    <div className="flex flex-wrap
                                    items-center
                                    justify-between
                                    gap-4 mt-4">

                        <div className="flex-1 min-w-0">

                            <h2 className="text-lg md:text-xl
                                           font-semibold
                                           break-words">

                                {currentVideo?.title ||
                                    "YouTube Video"}

                            </h2>

                            {currentVideo?.duration > 0 && (

                                <p className="text-xs
                                              text-neutral-400
                                              mt-2">

                                    Duration:{" "}

                                    {formatTime(
                                        currentVideo.duration
                                    )}

                                </p>

                            )}

                        </div>


                        {/* Save To Playlist Button */}

                        <button
                            onClick={handleSaveToPlaylist}
                            className="flex items-center
                                       justify-center gap-2
                                       px-4 py-3 rounded-xl
                                       bg-neutral-800
                                       hover:bg-neutral-700
                                       text-sm font-medium
                                       transition-colors"
                        >

                            <ListPlus size={19} />

                            Save to Playlist

                        </button>

                    </div>


                    {/* =================================
                        CUSTOM PLAYLIST CONTROLS
                    ================================= */}

                    {activePlaylist &&
                        currentIndex >= 0 && (

                        <div className="mt-6 p-4
                                        rounded-xl
                                        bg-neutral-900
                                        border border-neutral-800">

                            <div className="flex items-center
                                            justify-between
                                            gap-3">

                                <div className="flex items-center
                                                gap-3 min-w-0">

                                    <div className="w-10 h-10
                                                    bg-red-500/10
                                                    rounded-lg
                                                    flex items-center
                                                    justify-center
                                                    shrink-0">

                                        <ListVideo
                                            size={21}
                                            className="text-red-500"
                                        />

                                    </div>

                                    <div className="min-w-0">

                                        <h3 className="text-sm
                                                       font-semibold
                                                       truncate">

                                            {activePlaylist.name}

                                        </h3>

                                        <p className="text-xs
                                                      text-neutral-400
                                                      mt-1">

                                            Video {currentIndex + 1}

                                            {" "}of{" "}

                                            {activePlaylist.videos.length}

                                        </p>

                                    </div>

                                </div>

                                <button
                                    onClick={() =>
                                        navigate(
                                            `/playlists/${activePlaylist._id}`
                                        )
                                    }
                                    className="text-red-500
                                               text-xs shrink-0"
                                >

                                    View Playlist

                                </button>

                            </div>


                            {/* Playlist Position */}

                            <div className="h-1.5 mt-4
                                            bg-neutral-800
                                            rounded-full
                                            overflow-hidden">

                                <div
                                    className="h-full
                                               bg-red-600
                                               transition-all"
                                    style={{

                                        width: `${
                                            (
                                                (currentIndex + 1) /
                                                activePlaylist.videos.length
                                            ) * 100
                                        }%`

                                    }}
                                />

                            </div>


                            {/* Previous and Next */}

                            <div className="flex items-center
                                            justify-between
                                            gap-3 mt-4">

                                <button
                                    disabled={currentIndex <= 0}
                                    onClick={() =>
                                        playPlaylistVideo(
                                            currentIndex - 1
                                        )
                                    }
                                    className="flex items-center
                                               gap-2 px-4 py-2.5
                                               rounded-lg
                                               bg-neutral-800
                                               hover:bg-neutral-700
                                               text-sm
                                               disabled:opacity-30"
                                >

                                    <SkipBack size={17} />

                                    Previous

                                </button>

                                <button
                                    disabled={
                                        currentIndex >=
                                        activePlaylist.videos.length - 1
                                    }
                                    onClick={() =>
                                        playPlaylistVideo(
                                            currentIndex + 1
                                        )
                                    }
                                    className="flex items-center
                                               gap-2 px-4 py-2.5
                                               rounded-lg
                                               bg-red-600
                                               hover:bg-red-700
                                               text-sm
                                               disabled:opacity-30"
                                >

                                    Next

                                    <SkipForward size={17} />

                                </button>

                            </div>

                        </div>

                    )}

                </>


            /* =================================
               LOADING STATE
            ================================= */

            ) : loading ? (

                <div className="aspect-video
                                bg-neutral-900
                                border border-neutral-800
                                rounded-2xl
                                flex flex-col
                                items-center
                                justify-center gap-4">

                    <LoaderCircle
                        size={40}
                        className="animate-spin text-red-500"
                    />

                    <p className="text-sm text-neutral-400">

                        Loading content...

                    </p>

                </div>


            /* =================================
               EMPTY STATE
            ================================= */

            ) : (

                <div className="aspect-video
                                min-h-[230px]
                                bg-neutral-900
                                border border-neutral-800
                                rounded-2xl
                                flex flex-col
                                items-center
                                justify-center
                                gap-4 p-4 text-center">

                    <div className="w-20 h-20
                                    bg-red-500/10
                                    rounded-full
                                    flex items-center
                                    justify-center">

                        <CirclePlay
                            size={48}
                            className="text-red-500"
                        />

                    </div>

                    <h2 className="text-xl font-semibold">

                        Ready to watch?

                    </h2>

                    <p className="text-neutral-400
                                  text-sm max-w-sm">

                        Paste a YouTube video or playlist
                        link to get started.

                    </p>

                </div>

            )}


            {/* =================================
                CONTINUE WATCHING
            ================================= */}

            {isAuthenticated && (

                <ContinueWatching

                    key={user?._id}

                    refreshKey={refreshKey}

                />

            )}


            {/* =================================
                SAVE TO PLAYLIST MODAL
            ================================= */}

            {saveModalOpen &&
                currentVideo &&
                isAuthenticated && (

                <SaveToPlaylist

                    video={currentVideo}

                    onClose={() =>
                        setSaveModalOpen(false)
                    }

                />

            )}

        </div>
    );
}