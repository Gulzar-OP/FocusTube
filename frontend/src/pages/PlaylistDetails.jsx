import { useEffect, useState, useMemo } from "react";

import {
    useParams,
    Link
} from "react-router-dom";

import {
    ArrowLeft,
    CirclePlay,
    ListVideo,
    Clock,
    CheckCircle2,
    Circle,
    Trash2,
    Search,
    LoaderCircle,
    AlertCircle,
    RotateCcw,
    Trophy
} from "lucide-react";

import toast from "react-hot-toast";

import {
    getPlaylistProgressAPI,
    markVideoCompletionAPI,
    removeVideoFromPlaylistAPI
} from "../services/playlistApi";

import { formatTime } from "../utils/formatTime";


const FILTERS = [
    { id: "all", label: "All Videos" },
    { id: "completed", label: "Completed" },
    { id: "in-progress", label: "In Progress" },
    { id: "pending", label: "Pending" }
];


export default function PlaylistDetails() {

    const { id } = useParams();

    // ==========================================
    // STATES
    // ==========================================

    const [data, setData] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [search, setSearch] = useState("");

    const [filter, setFilter] = useState("all");

    const [refresh, setRefresh] = useState(0);

    const [updating, setUpdating] = useState(null);


    // ==========================================
    // FETCH PLAYLIST PROGRESS
    // ==========================================

    useEffect(() => {

        let active = true;

        const fetchPlaylist = async () => {

            try {

                setLoading(true);

                setError("");

                const response =
                    await getPlaylistProgressAPI(id);

                if (active) {
                    setData(response.data);
                }

            } catch (error) {

                if (active) {

                    setError(
                        error.response?.data?.message ||
                        "Unable to load playlist"
                    );
                }

            } finally {

                if (active) {
                    setLoading(false);
                }
            }
        };

        fetchPlaylist();

        return () => {
            active = false;
        };

    }, [id, refresh]);


    // ==========================================
    // EXTRACT RESPONSE DATA
    // ==========================================

    const playlist = data?.playlist;

    const statistics = data?.statistics;

    const resumeVideo = data?.resumeVideo;

    const lastWatchedVideo = data?.lastWatchedVideo;


    // ==========================================
    // FILTER AND SEARCH VIDEOS
    // ==========================================

    const filteredVideos = useMemo(() => {

        const videos = playlist?.videos || [];

        return videos.filter(video => {

            const matchesSearch =
                (video.title || "")
                    .toLowerCase()
                    .includes(
                        search.trim().toLowerCase()
                    );

            const matchesFilter =
                filter === "all" ||
                video.status === filter;

            return matchesSearch && matchesFilter;

        });

    }, [playlist, search, filter]);


    // ==========================================
    // MARK COMPLETED / INCOMPLETE
    // ==========================================

    const handleToggleCompletion = async (video) => {

        if (updating) return;

        try {

            setUpdating(video.videoId);

            const response =
                await markVideoCompletionAPI(
                    id,
                    video.videoId,
                    !video.isCompleted
                );

            toast.success(response.message);

            setRefresh(prev => prev + 1);

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Unable to update video"
            );

        } finally {

            setUpdating(null);
        }
    };


    // ==========================================
    // REMOVE VIDEO
    // ==========================================

    const handleRemoveVideo = async (videoId) => {

        if (updating) return;

        const confirmed = window.confirm(
            "Remove this video from your playlist?"
        );

        if (!confirmed) return;

        try {

            setUpdating(videoId);

            await removeVideoFromPlaylistAPI(
                id,
                videoId
            );

            toast.success("Video removed");

            setRefresh(prev => prev + 1);

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Unable to remove video"
            );

        } finally {

            setUpdating(null);
        }
    };


    // ==========================================
    // CREATE PLAYBACK URL
    // ==========================================

    const getVideoLink = (videoId) => {

        return `/?v=${videoId}&playlist=${id}`;
    };


    // ==========================================
    // LOADING STATE
    // ==========================================

    if (loading) {

        return (

            <div className="min-h-[60vh]
                            flex flex-col items-center
                            justify-center gap-4">

                <LoaderCircle
                    size={40}
                    className="animate-spin text-red-500"
                />

                <p className="text-sm text-neutral-400">
                    Loading playlist...
                </p>

            </div>
        );
    }


    // ==========================================
    // ERROR STATE
    // ==========================================

    if (error || !playlist || !statistics) {

        return (

            <div className="min-h-[60vh]
                            flex flex-col items-center
                            justify-center gap-4 p-4">

                <AlertCircle
                    size={45}
                    className="text-red-500"
                />

                <p className="text-neutral-400 text-center">

                    {error || "Playlist not found"}

                </p>

                <button
                    onClick={() =>
                        setRefresh(prev => prev + 1)
                    }
                    className="px-5 py-3 rounded-xl
                               bg-neutral-800"
                >

                    Try Again

                </button>

                <Link
                    to="/playlists"
                    className="text-sm text-red-400"
                >

                    Back to Playlists

                </Link>

            </div>
        );
    }


    // ==========================================
    // DERIVED DATA
    // ==========================================

    const firstVideo = playlist.videos?.[0];

    const isCourseCompleted =
        statistics.totalVideos > 0 &&
        statistics.completedVideos ===
        statistics.totalVideos;


    // ==========================================
    // JSX
    // ==========================================

    return (

        <div className="w-full min-w-0
                        max-w-7xl mx-auto
                        p-4 md:p-8">


            {/* BACK BUTTON */}

            <Link
                to="/playlists"
                className="inline-flex items-center
                           gap-2 text-sm
                           text-neutral-400
                           hover:text-white mb-6"
            >

                <ArrowLeft size={18} />

                My Playlists

            </Link>


            {/* PLAYLIST HEADER */}

            <div className="flex flex-col
                            sm:flex-row gap-5
                            sm:items-center mb-8">

                <div className="w-full sm:w-56
                                aspect-video
                                rounded-2xl overflow-hidden
                                bg-neutral-800 shrink-0">

                    {firstVideo?.thumbnail ? (

                        <img
                            src={firstVideo.thumbnail}
                            alt={playlist.name}
                            className="w-full h-full
                                       object-cover"
                        />

                    ) : (

                        <div className="w-full h-full
                                        flex items-center
                                        justify-center">

                            <ListVideo
                                size={50}
                                className="text-neutral-500"
                            />

                        </div>

                    )}

                </div>


                <div className="flex-1 min-w-0">

                    {playlist.source === "youtube" && (

                        <span className="inline-flex
                                         text-xs font-medium
                                         bg-red-500/10
                                         text-red-400
                                         rounded-md
                                         px-2 py-1 mb-3">

                            YouTube Playlist

                        </span>

                    )}

                    <h1 className="text-2xl md:text-4xl
                                   font-bold break-words">

                        {playlist.name}

                    </h1>

                    {playlist.description && (

                        <p className="text-sm
                                      text-neutral-400
                                      mt-3 break-words">

                            {playlist.description}

                        </p>

                    )}

                    <div className="flex flex-wrap
                                    items-center gap-4
                                    text-sm text-neutral-400
                                    mt-4">

                        <span className="flex items-center
                                         gap-2">

                            <ListVideo size={17} />

                            {statistics.totalVideos} Videos

                        </span>

                        {statistics.totalDuration > 0 && (

                            <span className="flex
                                             items-center
                                             gap-2">

                                <Clock size={17} />

                                {formatTime(
                                    statistics.totalDuration
                                )}

                                {" "}known duration

                            </span>

                        )}

                    </div>

                </div>

            </div>


            {/* COURSE PROGRESS CARD */}

            <div className="bg-neutral-900
                            border border-neutral-800
                            rounded-2xl p-5 md:p-6 mb-6">

                <div className="flex items-center
                                justify-between gap-3">

                    <div>

                        <h2 className="text-lg
                                       font-semibold">

                            Course Progress

                        </h2>

                        <p className="text-sm
                                      text-neutral-400 mt-1">

                            Keep learning, one video at a time.

                        </p>

                    </div>

                    <span className="text-3xl
                                     font-bold
                                     text-green-500">

                        {statistics.completionPercentage}%

                    </span>

                </div>


                {/* PROGRESS BAR */}

                <div className="h-3 bg-neutral-800
                                rounded-full
                                overflow-hidden mt-5">

                    <div
                        className="h-full bg-green-500
                                   rounded-full
                                   transition-all duration-500"
                        style={{
                            width:
                                `${statistics.completionPercentage}%`
                        }}
                    />

                </div>

                <p className="text-sm text-neutral-400 mt-3">

                    {statistics.completedVideos} of{" "}

                    {statistics.totalVideos} videos completed

                </p>


                {/* CONTINUE LEARNING */}

                {resumeVideo && !isCourseCompleted && (

                    <div className="mt-5">

                        <Link
                            to={getVideoLink(
                                resumeVideo.videoId
                            )}
                            className="flex items-center
                                       justify-center gap-2
                                       bg-red-600
                                       hover:bg-red-700
                                       rounded-xl px-5 py-3
                                       font-semibold"
                        >

                            <CirclePlay size={21} />

                            {lastWatchedVideo
                                ? "Continue Learning"
                                : "Start Learning"}

                        </Link>

                        <p className="text-xs
                                      text-neutral-400
                                      mt-3 break-words">

                            Next: {resumeVideo.title}

                            {resumeVideo.progress > 0 && (

                                <span>

                                    {" · Resume at "}

                                    {formatTime(
                                        resumeVideo.progress
                                    )}

                                </span>

                            )}

                        </p>

                    </div>

                )}


                {/* COURSE COMPLETED */}

                {isCourseCompleted && (

                    <div className="mt-5 p-4
                                    bg-green-500/10
                                    border border-green-500/20
                                    rounded-xl">

                        <div className="flex items-center
                                        gap-3">

                            <Trophy
                                size={30}
                                className="text-green-500
                                           shrink-0"
                            />

                            <div>

                                <h3 className="font-semibold
                                               text-green-400">

                                    Course Completed!

                                </h3>

                                <p className="text-xs
                                              text-neutral-400
                                              mt-1">

                                    You completed every video.

                                </p>

                            </div>

                        </div>

                        {firstVideo && (

                            <Link
                                to={getVideoLink(
                                    firstVideo.videoId
                                )}
                                className="inline-flex
                                           items-center gap-2
                                           text-sm
                                           text-green-400 mt-4"
                            >

                                <RotateCcw size={16} />

                                Watch Again

                            </Link>

                        )}

                    </div>

                )}

            </div>


            {/* STATISTICS */}

            <div className="grid grid-cols-2
                            lg:grid-cols-4 gap-3 mb-8">

                <StatCard
                    icon={ListVideo}
                    label="Total Videos"
                    value={statistics.totalVideos}
                    color="text-blue-400"
                />

                <StatCard
                    icon={CheckCircle2}
                    label="Completed"
                    value={statistics.completedVideos}
                    color="text-green-400"
                />

                <StatCard
                    icon={CirclePlay}
                    label="In Progress"
                    value={statistics.inProgressVideos}
                    color="text-yellow-400"
                />

                <StatCard
                    icon={Circle}
                    label="Pending"
                    value={statistics.pendingVideos}
                    color="text-neutral-400"
                />

            </div>


            {/* VIDEO LIST HEADING */}

            <div className="flex items-center
                            justify-between gap-3 mb-4">

                <h2 className="text-xl font-semibold">

                    Course Videos

                </h2>

                <span className="text-xs
                                 text-neutral-400">

                    {filteredVideos.length} videos

                </span>

            </div>


            {/* SEARCH */}

            <div className="flex items-center
                            gap-3 px-4
                            bg-neutral-900
                            border border-neutral-800
                            rounded-xl mb-4">

                <Search
                    size={19}
                    className="text-neutral-400 shrink-0"
                />

                <input
                    type="text"
                    value={search}
                    onChange={e =>
                        setSearch(e.target.value)
                    }
                    placeholder="Search course videos..."
                    className="w-full min-w-0
                               bg-transparent
                               py-3 outline-none text-sm"
                />

            </div>


            {/* FILTERS */}

            <div className="flex flex-wrap
                            gap-2 mb-5">

                {FILTERS.map(item => (

                    <button
                        key={item.id}
                        onClick={() => setFilter(item.id)}
                        className={`px-4 py-2
                                    rounded-lg text-sm
                                    transition-colors
                                    ${
                                        filter === item.id

                                            ? "bg-red-600 text-white"

                                            : "bg-neutral-900 text-neutral-400 hover:bg-neutral-800"
                                    }`}
                    >

                        {item.label}

                    </button>

                ))}

            </div>


            {/* VIDEOS */}

            <div className="space-y-3">

                {filteredVideos.length === 0 ? (

                    <div className="bg-neutral-900
                                    border border-neutral-800
                                    rounded-xl py-14
                                    px-4 text-center">

                        <ListVideo
                            size={45}
                            className="mx-auto
                                       text-neutral-600"
                        />

                        <h3 className="font-semibold mt-4">

                            No videos found

                        </h3>

                        <p className="text-sm
                                      text-neutral-400 mt-2">

                            Try changing your search or filter.

                        </p>

                        <button
                            onClick={() => {

                                setSearch("");

                                setFilter("all");

                            }}
                            className="text-sm
                                       text-red-400 mt-4"
                        >

                            Clear Filters

                        </button>

                    </div>

                ) : (

                    filteredVideos.map(video => (

                        <PlaylistVideoCard

                            key={video._id || video.videoId}

                            video={video}

                            link={getVideoLink(
                                video.videoId
                            )}

                            index={
                                playlist.videos.findIndex(
                                    item =>
                                        item.videoId ===
                                        video.videoId
                                ) + 1
                            }

                            busy={
                                updating === video.videoId
                            }

                            disabled={Boolean(updating)}

                            onToggle={() =>
                                handleToggleCompletion(video)
                            }

                            onRemove={() =>
                                handleRemoveVideo(
                                    video.videoId
                                )
                            }

                        />

                    ))

                )}

            </div>

        </div>
    );
}


// ==============================================
// STATISTICS CARD COMPONENT
// ==============================================

function StatCard({
    icon: Icon,
    label,
    value,
    color
}) {

    return (

        <div className="bg-neutral-900
                        border border-neutral-800
                        rounded-xl p-4">

            <Icon
                size={23}
                className={color}
            />

            <p className={`text-2xl md:text-3xl
                           font-bold mt-3 ${color}`}>

                {value}

            </p>

            <p className="text-xs sm:text-sm
                          text-neutral-400 mt-1">

                {label}

            </p>

        </div>
    );
}


// ==============================================
// PLAYLIST VIDEO CARD COMPONENT
// ==============================================

function PlaylistVideoCard({
    video,
    link,
    index,
    busy,
    disabled,
    onToggle,
    onRemove
}) {

    const percentage = video.isCompleted

        ? 100

        : Math.max(
            0,
            Math.min(100, video.percentage || 0)
        );


    return (

        <div className={`p-3 sm:p-4
                         rounded-xl border
                         transition-colors
                         ${
                            video.isCompleted

                                ? "bg-green-500/5 border-green-500/20"

                                : "bg-neutral-900 border-neutral-800"
                         }`}>


            <div className="flex items-start
                            gap-3 min-w-0">


                {/* COMPLETION BUTTON */}

                <button
                    type="button"
                    onClick={onToggle}
                    disabled={disabled}
                    title={
                        video.isCompleted

                            ? "Mark incomplete"

                            : "Mark completed"
                    }
                    aria-label={
                        video.isCompleted

                            ? "Mark incomplete"

                            : "Mark completed"
                    }
                    className="shrink-0 mt-2
                               disabled:opacity-50"
                >

                    {busy ? (

                        <LoaderCircle
                            size={23}
                            className="animate-spin
                                       text-neutral-400"
                        />

                    ) : video.isCompleted ? (

                        <CheckCircle2
                            size={23}
                            className="text-green-500"
                        />

                    ) : (

                        <Circle
                            size={23}
                            className="text-neutral-500
                                       hover:text-green-500"
                        />

                    )}

                </button>


                {/* THUMBNAIL */}

                <Link
                    to={link}
                    className="relative
                               w-24 sm:w-40
                               aspect-video
                               rounded-lg
                               overflow-hidden
                               shrink-0
                               bg-neutral-800 group"
                >

                    <img
                        src={
                            video.thumbnail ||
                            `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`
                        }
                        alt={video.title}
                        loading="lazy"
                        className="w-full h-full
                                   object-cover"
                    />

                    <div className="absolute inset-0
                                    bg-black/30
                                    flex items-center
                                    justify-center
                                    opacity-0
                                    group-hover:opacity-100
                                    transition-opacity">

                        <CirclePlay
                            size={30}
                            className="text-white"
                        />

                    </div>

                    {video.duration > 0 && (

                        <span className="absolute
                                         bottom-1 right-1
                                         bg-black/80
                                         text-white
                                         text-[10px]
                                         px-1.5 py-0.5
                                         rounded">

                            {formatTime(video.duration)}

                        </span>

                    )}

                </Link>


                {/* VIDEO INFORMATION */}

                <div className="flex-1 min-w-0">

                    <Link
                        to={link}
                        className="text-sm sm:text-base
                                   font-semibold
                                   hover:text-red-400
                                   line-clamp-2
                                   break-words"
                    >

                        {index}. {video.title}

                    </Link>


                    {/* STATUS */}

                    <div className="mt-2">

                        {video.isCompleted ? (

                            <span className="text-xs
                                             text-green-400">

                                Completed

                            </span>

                        ) : video.progress > 0 ? (

                            <span className="text-xs
                                             text-yellow-400">

                                {percentage}% watched

                            </span>

                        ) : (

                            <span className="text-xs
                                             text-neutral-500">

                                Not started

                            </span>

                        )}

                    </div>


                    {/* INDIVIDUAL PROGRESS */}

                    <div className="h-1.5
                                    bg-neutral-800
                                    rounded-full
                                    overflow-hidden mt-3">

                        <div
                            className={`h-full rounded-full
                                        transition-all
                                        ${
                                            video.isCompleted

                                                ? "bg-green-500"

                                                : "bg-red-500"
                                        }`}
                            style={{
                                width: `${percentage}%`
                            }}
                        />

                    </div>


                    {!video.isCompleted &&
                        video.progress > 0 && (

                        <p className="text-[11px]
                                      text-neutral-400 mt-2">

                            Resume at{" "}

                            {formatTime(video.progress)}

                        </p>

                    )}

                </div>


                {/* REMOVE BUTTON */}

                <button
                    type="button"
                    onClick={onRemove}
                    disabled={disabled}
                    title="Remove video"
                    aria-label="Remove video"
                    className="text-neutral-500
                               hover:text-red-500
                               shrink-0 p-1
                               disabled:opacity-50"
                >

                    <Trash2 size={17} />

                </button>

            </div>

        </div>
    );
}