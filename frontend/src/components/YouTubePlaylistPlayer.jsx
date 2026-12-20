import { useRef, useState, useMemo } from "react";
import YouTube from "react-youtube";

import {
    SkipBack,
    SkipForward,
    ListPlus,
    ListVideo,
    CirclePlay,
    LoaderCircle,
    AlertCircle
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import useAuth from "../hooks/useAuth";

import SaveYouTubePlaylistModal from
    "./playlist/SaveYouTubePlaylistModal";


export default function YouTubePlaylistPlayer({
    playlistId
}) {

    const playerRef = useRef(null);

    const navigate = useNavigate();

    const { isAuthenticated } = useAuth();


    // ==========================================
    // STATES
    // ==========================================

    const [saveModalOpen, setSaveModalOpen] =
        useState(false);

    const [videos, setVideos] = useState([]);

    const [currentIndex, setCurrentIndex] =
        useState(0);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [videoTitles, setVideoTitles] =
        useState({});


    // ==========================================
    // PLAYER OPTIONS
    // ==========================================

    const opts = useMemo(() => ({

        width: "100%",

        height: "100%",

        playerVars: {

            autoplay: 1,

            playsinline: 1,

            rel: 0,

            listType: "playlist",

            list: playlistId

        }

    }), [playlistId]);


    // ==========================================
    // SYNC PLAYLIST VIDEOS
    // ==========================================

    const syncPlaylist = (player) => {

        try {

            const playlist = player.getPlaylist();

            const index = player.getPlaylistIndex();

            if (Array.isArray(playlist)) {

                setVideos(playlist);
            }

            if (Number.isInteger(index) && index >= 0) {

                setCurrentIndex(index);
            }

            // Get currently playing video title
            // when available

            const videoData = player.getVideoData?.();

            if (videoData?.video_id && videoData?.title) {

                setVideoTitles(prev => {

                    if (
                        prev[videoData.video_id] ===
                        videoData.title
                    ) {
                        return prev;
                    }

                    return {
                        ...prev,
                        [videoData.video_id]: videoData.title
                    };
                });
            }

            setLoading(false);

        } catch (error) {

            console.error(
                "Playlist sync failed:",
                error
            );

            setLoading(false);
        }
    };


    // ==========================================
    // PLAYER READY
    // ==========================================

    const handleReady = (event) => {

        playerRef.current = event.target;

        setLoading(false);

        syncPlaylist(event.target);
    };


    // ==========================================
    // PLAYER STATE CHANGE
    // ==========================================

    const handleStateChange = (event) => {

        playerRef.current = event.target;

        // 1 = Playing
        // 2 = Paused
        // 5 = Cued

        if ([1, 2, 5].includes(event.data)) {

            setError("");

            syncPlaylist(event.target);
        }
    };


    // ==========================================
    // PLAY SELECTED VIDEO
    // ==========================================

    const playVideo = (index) => {

        if (
            index < 0 ||
            index >= videos.length
        ) return;

        setError("");

        playerRef.current?.playVideoAt(index);
    };


    // ==========================================
    // PREVIOUS VIDEO
    // ==========================================

    const handlePrevious = () => {

        if (currentIndex <= 0) return;

        playVideo(currentIndex - 1);
    };


    // ==========================================
    // NEXT VIDEO
    // ==========================================

    const handleNext = () => {

        if (
            currentIndex >= videos.length - 1
        ) return;

        playVideo(currentIndex + 1);
    };


    // ==========================================
    // SAVE ENTIRE PLAYLIST
    // ==========================================

    const handleSavePlaylist = () => {

        if (!isAuthenticated) {

            navigate("/login", {

                state: {

                    from: {

                        pathname: "/",

                        search: `?list=${playlistId}`

                    }

                }

            });

            return;
        }

        if (!videos.length) {

            return toast.error(
                "Start playback to load playlist videos"
            );
        }

        if (new Set(videos).size > 500) {

            return toast.error(
                "Maximum 500 unique videos allowed"
            );
        }

        setSaveModalOpen(true);
    };


    // ==========================================
    // PLAYER ERROR
    // ==========================================

    const handleError = (event) => {

        setLoading(false);

        const errors = {

            2: "Invalid video or playlist.",

            5: "Unable to play this video.",

            100: "Video is private or unavailable.",

            101: "Embedded playback is not allowed.",

            150: "Embedded playback is not allowed.",

            153: "YouTube could not identify the application."

        };

        setError(

            errors[event.data] ||

            "Unable to play this YouTube content"

        );
    };


    // ==========================================
    // CURRENT VIDEO
    // ==========================================

    const currentVideoId = videos[currentIndex];

    const currentTitle =
        videoTitles[currentVideoId] ||
        (videos.length
            ? `Video ${currentIndex + 1}`
            : "YouTube Playlist");

    const uniqueVideos = [...new Set(videos)];


    // ==========================================
    // JSX
    // ==========================================

    return (

        <div className="w-full min-w-0">


            {/* =================================
                YOUTUBE PLAYER
            ================================= */}

            <div className="relative aspect-video
                            w-full bg-black
                            rounded-xl overflow-hidden">

                <YouTube

                    opts={opts}

                    onReady={handleReady}

                    onStateChange={handleStateChange}

                    onError={handleError}

                    className="w-full h-full"

                    iframeClassName="w-full h-full"

                />


                {/* Loading Overlay */}

                {loading && (

                    <div className="absolute inset-0
                                    bg-black/70
                                    flex items-center
                                    justify-center
                                    pointer-events-none">

                        <LoaderCircle
                            size={40}
                            className="animate-spin
                                       text-red-500"
                        />

                    </div>

                )}

            </div>


            {/* =================================
                ERROR MESSAGE
            ================================= */}

            {error && (

                <div className="flex items-start
                                gap-3 mt-4 p-4
                                bg-red-500/10
                                border border-red-500/30
                                rounded-xl">

                    <AlertCircle
                        size={20}
                        className="text-red-500 shrink-0"
                    />

                    <p className="text-sm text-red-400">

                        {error}

                    </p>

                </div>

            )}


            {/* =================================
                CURRENT VIDEO INFORMATION
            ================================= */}

            <div className="mt-5">

                <h2 className="text-lg md:text-xl
                               font-semibold break-words">

                    {currentTitle}

                </h2>

                <p className="text-sm
                              text-neutral-400 mt-2">

                    {videos.length

                        ? `Video ${currentIndex + 1} of ${videos.length}`

                        : "YouTube Playlist"}

                </p>

            </div>


            {/* =================================
                PLAYLIST PROGRESS
            ================================= */}

            {videos.length > 0 && (

                <div className="h-1.5 mt-4
                                bg-neutral-800
                                rounded-full
                                overflow-hidden">

                    <div

                        className="h-full bg-red-600
                                   transition-all"

                        style={{

                            width: `${
                                Math.min(
                                    100,
                                    (
                                        (currentIndex + 1) /
                                        videos.length
                                    ) * 100
                                )
                            }%`

                        }}

                    />

                </div>

            )}


            {/* =================================
                PREVIOUS AND NEXT BUTTONS
            ================================= */}

            <div className="flex items-center
                            justify-between gap-2
                            my-5">

                <button

                    type="button"

                    onClick={handlePrevious}

                    disabled={
                        !videos.length ||
                        currentIndex === 0
                    }

                    className="flex items-center
                               gap-2 bg-neutral-800
                               hover:bg-neutral-700
                               px-3 sm:px-4 py-3
                               rounded-xl text-sm
                               disabled:opacity-30
                               transition-colors"

                >

                    <SkipBack size={18} />

                    Previous

                </button>


                <span className="text-xs sm:text-sm
                                 text-neutral-400
                                 whitespace-nowrap">

                    {videos.length

                        ? `${currentIndex + 1} / ${videos.length}`

                        : "—"}

                </span>


                <button

                    type="button"

                    onClick={handleNext}

                    disabled={
                        !videos.length ||
                        currentIndex >= videos.length - 1
                    }

                    className="flex items-center
                               gap-2 bg-red-600
                               hover:bg-red-700
                               px-3 sm:px-4 py-3
                               rounded-xl text-sm
                               disabled:opacity-30
                               transition-colors"

                >

                    Next

                    <SkipForward size={18} />

                </button>

            </div>


            {/* =================================
                SAVE ENTIRE PLAYLIST
            ================================= */}

            <button

                type="button"

                onClick={handleSavePlaylist}

                disabled={!videos.length}

                className="w-full flex flex-wrap
                           items-center justify-center
                           gap-2 bg-red-600
                           hover:bg-red-700
                           rounded-xl px-4 py-3
                           mb-5 font-semibold text-sm
                           disabled:opacity-50
                           transition-colors"

            >

                <ListPlus size={20} />

                Save Entire Playlist

                {uniqueVideos.length > 0 && (

                    <span>

                        ({uniqueVideos.length} Videos)

                    </span>

                )}

            </button>


            {/* =================================
                PLAYLIST VIDEO LIST
            ================================= */}

            <div className="bg-neutral-900
                            border border-neutral-800
                            rounded-xl overflow-hidden">


                {/* Playlist Header */}

                <div className="flex items-center
                                justify-between
                                gap-3 p-4
                                border-b border-neutral-800">

                    <div className="flex items-center gap-2">

                        <ListVideo

                            size={20}

                            className="text-red-500"

                        />

                        <h3 className="font-semibold">

                            Playlist Videos

                        </h3>

                    </div>


                    <span className="text-xs
                                     text-neutral-400
                                     whitespace-nowrap">

                        {videos.length} videos

                    </span>

                </div>


                {/* Videos */}

                <div className="space-y-2
                                max-h-[500px]
                                overflow-y-auto
                                p-3">


                    {videos.length === 0 ? (

                        <div className="text-center
                                        py-10 px-3">

                            <ListVideo

                                size={40}

                                className="mx-auto
                                           text-neutral-600"

                            />

                            <p className="text-sm
                                          text-neutral-400
                                          mt-3">

                                Start playback to load
                                playlist videos.

                            </p>

                        </div>

                    ) : (

                        videos.map((videoId, index) => (

                            <button

                                type="button"

                                key={`${videoId}-${index}`}

                                onClick={() => playVideo(index)}

                                className={`w-full min-w-0
                                            flex items-center
                                            gap-3 p-3
                                            rounded-xl
                                            text-left border
                                            transition-colors
                                            ${
                                                currentIndex === index

                                                    ? "bg-red-500/10 border-red-500/50"

                                                    : "bg-neutral-950 border-neutral-800 hover:bg-neutral-800"
                                            }`}

                            >


                                {/* Video Number */}

                                <span className="text-xs
                                                 text-neutral-400
                                                 w-5 shrink-0">

                                    {index + 1}

                                </span>


                                {/* Thumbnail */}

                                <div className="relative
                                                w-24 sm:w-36
                                                aspect-video
                                                shrink-0
                                                rounded-lg
                                                overflow-hidden">

                                    <img

                                        src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}

                                        alt={`Video ${index + 1}`}

                                        loading="lazy"

                                        className="w-full h-full
                                                   object-cover"

                                    />


                                    {currentIndex === index && (

                                        <div className="absolute
                                                        inset-0
                                                        bg-black/40
                                                        flex items-center
                                                        justify-center">

                                            <CirclePlay

                                                size={28}

                                                className="text-white"

                                            />

                                        </div>

                                    )}

                                </div>


                                {/* Video Details */}

                                <div className="flex-1 min-w-0">

                                    <p className={`text-sm
                                                  font-medium
                                                  line-clamp-2
                                                  break-words
                                                  ${
                                                      currentIndex === index

                                                          ? "text-red-400"

                                                          : "text-white"
                                                  }`}>

                                        {videoTitles[videoId] ||
                                            `Video ${index + 1}`}

                                    </p>


                                    <p className="text-xs
                                                  text-neutral-400
                                                  mt-2">

                                        {currentIndex === index

                                            ? "Selected"

                                            : "Click to play"}

                                    </p>

                                </div>

                            </button>

                        ))

                    )}

                </div>

            </div>


            {/* =================================
                SAVE YOUTUBE PLAYLIST MODAL
                IMPORTANT: THIS WAS MISSING
            ================================= */}

            {saveModalOpen && isAuthenticated && (

                <SaveYouTubePlaylistModal

                    playlistId={playlistId}

                    videos={uniqueVideos}

                    onClose={() =>
                        setSaveModalOpen(false)
                    }

                />

            )}

        </div>
    );
}