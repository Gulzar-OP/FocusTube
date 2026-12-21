import { useState, useEffect, useRef } from "react";

import { useSearchParams, useNavigate } from "react-router-dom";

import {
  CirclePlay,
  Link2,
  LoaderCircle,
  RotateCcw,
  ListPlus,
  SkipBack,
  SkipForward,
  ListVideo,
  ChevronRight,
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
  getVideoProgressAPI,
} from "../services/historyApi";

import { getPlaylistProgressAPI } from "../services/playlistApi";

import useAuth from "../hooks/useAuth";
import { formatTime } from "../utils/formatTime";

export default function Home() {
  const navigate = useNavigate();

  const [searchParams, setSearchParams] = useSearchParams();

  const { isAuthenticated, user } = useAuth();

  // ==========================================
  // STATES
  // ==========================================

  const [url, setUrl] = useState("");
  const [video, setVideo] = useState(null);
  const [youtubePlaylist, setYoutubePlaylist] = useState(null);
  const [loading, setLoading] = useState(false);
  const [playerKey, setPlayerKey] = useState(0);
  const [startAt, setStartAt] = useState(0);
  const [videoMetadata, setVideoMetadata] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [activePlaylist, setActivePlaylist] = useState(null);

  // ==========================================
  // REFERENCES
  // ==========================================

  const [autoplayNext, setAutoplayNext] = useState(true);
  const [playlistError, setPlaylistError] = useState("");
  const [playlistLoading, setPlaylistLoading] = useState(false);
  const [playlistRetry, setPlaylistRetry] = useState(0);
  const activeRowRef = useRef(null);
  const requestRef = useRef(0);
  const progressQueueRef = useRef(Promise.resolve());
  const currentUserRef = useRef(user?._id);
  currentUserRef.current = user?._id;

  // ==========================================
  // URL PARAMETERS
  // ==========================================

  const requestedVideoId = searchParams.get("v");
  const playlistId = searchParams.get("playlist");
  const youtubePlaylistId = searchParams.get("list");

  // ==========================================
  // GET SAVED PLAYBACK POSITION
  // ==========================================

  const getResumePosition = async (videoId) => {
    if (!isAuthenticated) return 0;

    try {
      const response = await getVideoProgressAPI(videoId);
      const data = response.data;
      if (data.isCompleted) return 0;
      return data.progress || 0;
    } catch (error) {
      console.error("Unable to fetch saved progress:", error);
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
        if (!/^[a-zA-Z0-9_-]{2,150}$/.test(youtubePlaylistId)) {
          setVideo(null);
          setYoutubePlaylist(null);
          setLoading(false);
          toast.error("Invalid playlist ID");
          return;
        }

        const playlistUrl = `https://www.youtube.com/playlist?list=${youtubePlaylistId}`;

        setVideo(null);
        setActivePlaylist(null);
        setStartAt(0);
        setUrl(playlistUrl);
        setYoutubePlaylist({
          type: "playlist",
          playlistId: youtubePlaylistId,
          playlistUrl,
          embedUrl: `https://www.youtube.com/embed/videoseries?list=${youtubePlaylistId}`,
        });
        setPlayerKey((prev) => prev + 1);
        setLoading(false);
        return;
      }

      // NO VIDEO SELECTED
      if (!requestedVideoId || !/^[a-zA-Z0-9_-]{11}$/.test(requestedVideoId)) {
        setVideo(null);
        setYoutubePlaylist(null);
        setStartAt(0);
        setLoading(false);
        return;
      }

      // INDIVIDUAL VIDEO
      setLoading(true);
      setYoutubePlaylist(null);

      const videoUrl = `https://www.youtube.com/watch?v=${requestedVideoId}`;
      const resumePosition = await getResumePosition(requestedVideoId);

      if (requestId !== requestRef.current) return;

      setUrl(videoUrl);
      setStartAt(resumePosition);
      setVideo({
        type: "video",
        videoId: requestedVideoId,
        videoUrl,
        embedUrl: `https://www.youtube.com/embed/${requestedVideoId}`,
        thumbnail: `https://i.ytimg.com/vi/${requestedVideoId}/hqdefault.jpg`,
      });
      setPlayerKey((prev) => prev + 1);
      setLoading(false);
    };

    loadContent();

    return () => {
      requestRef.current++;
    };
  }, [requestedVideoId, youtubePlaylistId, isAuthenticated, user?._id]);

  // ==========================================
  // FETCH CUSTOM PLAYLIST
  // ==========================================

  useEffect(() => {
    let active = true;

    setActivePlaylist(null);
    setPlaylistError("");
    setPlaylistLoading(false);
    if (!playlistId || youtubePlaylistId) return;
    if (!isAuthenticated) {
      setPlaylistError("Sign in to load your saved playlist.");
      return;
    }
    setPlaylistLoading(true);
    getPlaylistProgressAPI(playlistId)
      .then((response) => {
        if (!active) return;
        const playlist = response.data?.playlist;
        if (!playlist || !Array.isArray(playlist.videos)) {
          throw new Error("Invalid playlist response");
        }
        setActivePlaylist(playlist);
      })
      .catch((error) => {
        if (active)
          setPlaylistError(
            error.response?.data?.message ||
              error.message ||
              "Unable to load playlist",
          );
      })
      .finally(() => {
        if (active) setPlaylistLoading(false);
      });
    return () => {
      active = false;
    };
  }, [
    playlistId,
    youtubePlaylistId,
    isAuthenticated,
    user?._id,
    playlistRetry,
  ]);

  // ==========================================
  // PROCESS YOUTUBE URL
  // ==========================================

  const handleSearch = async (e) => {
    e.preventDefault();

    if (!url.trim()) {
      return toast.error("Enter a YouTube URL");
    }

    const requestId = ++requestRef.current;

    try {
      setLoading(true);

      const response = await processVideoAPI(url.trim());

      if (requestId !== requestRef.current) return;

      const videoData = response.data;

      // DIRECT YOUTUBE PLAYLIST
      if (videoData.type === "playlist") {
        if (!videoData.playlistId) {
          throw new Error("Invalid YouTube playlist");
        }

        setVideo(null);
        setVideoMetadata(null);
        setActivePlaylist(null);
        setSaveModalOpen(false);
        setStartAt(0);

        // Same playlist: reload directly
        if (youtubePlaylistId === videoData.playlistId) {
          setYoutubePlaylist(videoData);
          setPlayerKey((prev) => prev + 1);
        } else {
          setSearchParams({ list: videoData.playlistId });
        }

        toast.success("YouTube playlist loaded");
        return;
      }

      // INDIVIDUAL YOUTUBE VIDEO
      if (!videoData.videoId) {
        throw new Error("Invalid YouTube video");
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
        const resumePosition = await getResumePosition(videoData.videoId);

        if (requestId !== requestRef.current) return;

        setStartAt(resumePosition);
        setVideo(videoData);
        setPlayerKey((prev) => prev + 1);
      } else {
        setSearchParams({ v: videoData.videoId });
        setActivePlaylist(null);
      }

      toast.success("Video loaded");
    } catch (error) {
      if (requestId === requestRef.current) {
        toast.error(
          error.response?.data?.message ||
            error.message ||
            "Unable to load video or playlist",
        );
      }
    } finally {
      if (requestId === requestRef.current) {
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
        title: data.title,
      });
      return true;
    } catch (error) {
      console.error("History save failed:", error);
      return false;
    }
  };

  // ==========================================
  // SAVE PLAYBACK PROGRESS
  // ==========================================

  const handleProgress = (data) => {
    if (!isAuthenticated || !user?._id) return;

    const ownerId = user._id;

    progressQueueRef.current = progressQueueRef.current
      .catch(() => {})
      .then(async () => {
        if (currentUserRef.current !== ownerId) return;

        await updateProgressAPI(data.videoId, {
          progress: data.progress,
          duration: data.duration,
          ended: data.ended,
        });

        if (currentUserRef.current === ownerId) {
          setRefreshKey((prev) => prev + 1);
        }
      })
      .catch((error) => {
        console.error("Progress save failed:", error);
      });
  };

  // ==========================================
  // RESTART VIDEO
  // ==========================================

  const handleRestart = () => {
    setStartAt(0);
    setPlayerKey((prev) => prev + 1);
    toast.success("Playing from beginning");
  };

  // ==========================================
  // CUSTOM PLAYLIST CURRENT INDEX
  // ==========================================

  const currentIndex =
    (String(activePlaylist?._id) === playlistId
      ? activePlaylist.videos
      : []
    )?.findIndex((item) => item.videoId === video?.videoId) ?? -1;

  // ==========================================
  // KEEP ACTIVE ROW CENTERED IN QUEUE
  // ==========================================

  useEffect(() => {
    const row = activeRowRef.current;
    if (row) {
      const parent = row.parentElement;
      if (parent)
        parent.scrollTop = Math.max(
          0,
          row.offsetTop -
            parent.offsetTop -
            parent.clientHeight / 2 +
            row.clientHeight / 2,
        );
    }
  }, [currentIndex, activePlaylist]);

  const playPlaylistVideo = (index) => {
    const nextVideo = activePlaylist?.videos?.[index];

    if (
      !nextVideo ||
      index === currentIndex ||
      String(activePlaylist._id) !== playlistId
    )
      return;

    setSearchParams({
      v: nextVideo.videoId,
      playlist: playlistId,
    });
  };

  // ==========================================
  // AUTOMATIC NEXT VIDEO
  // ==========================================

  const handleVideoEnd = (endedVideoId) => {
    if (endedVideoId !== requestedVideoId) return;

    if (!autoplayNext || !activePlaylist || currentIndex < 0) return;

    if (currentIndex + 1 < activePlaylist.videos.length) {
      playPlaylistVideo(currentIndex + 1);
    } else {
      toast.success("Playlist completed!");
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
            search: `?${searchParams.toString()}`,
          },
        },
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
        ...(videoMetadata?.videoId === video.videoId ? videoMetadata : {}),
      }
    : null;

  const inPlaylist = activePlaylist && currentIndex >= 0;

  // ==========================================
  // JSX
  // ==========================================

  return (
    <div className="mx-auto w-full min-w-0 max-w-7xl px-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-5 md:p-8">
      {/* HEADING */}
      <header className="mb-5 md:mb-8">
        <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl md:text-5xl">
          Watch. Focus.{" "}
          <span className="bg-gradient-to-r from-red-500 to-orange-400 bg-clip-text text-transparent">
            Learn.
          </span>
        </h1>
        <p className="mt-2 text-sm text-neutral-400 md:text-base">
          Your personal video workspace.
        </p>
      </header>

      {/* SEARCH FORM */}
      <form
        onSubmit={handleSearch}
        className="mb-3 flex flex-col gap-3 sm:flex-row"
      >
        <div className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl border border-neutral-800 bg-neutral-900 px-4 transition focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-500/20">
          <Link2 size={20} className="shrink-0 text-neutral-500" />
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste YouTube video or playlist link"
            className="w-full min-w-0 bg-transparent py-3.5 text-base outline-none placeholder:text-neutral-500 sm:text-sm"
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-red-600 px-6 py-3.5 font-semibold shadow-lg shadow-red-900/30 transition hover:bg-red-500 active:scale-[0.98] disabled:opacity-50"
        >
          {loading ? (
            <LoaderCircle size={20} className="animate-spin" />
          ) : (
            <CirclePlay size={20} />
          )}
          {loading ? "Loading..." : "Watch"}
        </button>
      </form>

      {/* Supported URL Types */}
      <div
        className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:mb-8 md:px-0
                   [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {["YouTube Videos", "YouTube Shorts", "YouTube Playlists"].map(
          (label) => (
            <span
              key={label}
              className="shrink-0 rounded-full border border-neutral-800 bg-neutral-900 px-3 py-1.5 text-xs text-neutral-400"
            >
              {label}
            </span>
          ),
        )}
      </div>

      {/* DIRECT YOUTUBE PLAYLIST PLAYER */}
      {youtubePlaylist ? (
        <div className="w-full min-w-0">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-500/10">
              <ListVideo size={24} className="text-red-500" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-semibold">YouTube Playlist</h2>
              <p className="text-xs text-neutral-400">
                Direct playlist playback
              </p>
            </div>
          </div>

          <YouTubePlaylistPlayer
            key={`${youtubePlaylist.playlistId}-${playerKey}`}
            playlistId={youtubePlaylist.playlistId}
          />
        </div>
      ) : video ? (
        /* INDIVIDUAL VIDEO PLAYER */
        <>
          {/* Resume Banner */}
          {startAt > 0 && (
            <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl border border-neutral-800 bg-neutral-900 px-4 py-3">
              <p className="min-w-0 text-sm text-neutral-400">
                Resuming from
                <span className="ml-2 font-semibold text-white">
                  {formatTime(startAt)}
                </span>
              </p>

              <button
                onClick={handleRestart}
                className="flex shrink-0 items-center gap-2 rounded-full bg-red-500/10 px-3 py-1.5 text-sm font-medium text-red-400 transition active:scale-95"
              >
                <RotateCcw size={15} />
                Start over
              </button>
            </div>
          )}

          {/* Video Player: edge-to-edge on phones */}
          <div className="-mx-4 sm:mx-0">
            <VideoPlayer
              key={user?._id || "guest"}
              reloadKey={playerKey}
              video={video}
              startAt={startAt}
              onVideoPlay={handleVideoPlay}
              onProgress={handleProgress}
              onVideoEnd={handleVideoEnd}
            />
          </div>

          {/* Video Information */}
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 flex-1">
              <h2 className="break-words text-lg font-semibold leading-snug md:text-xl">
                {currentVideo?.title || "YouTube Video"}
              </h2>

              {currentVideo?.duration > 0 && (
                <p className="mt-1.5 text-xs text-neutral-400">
                  Duration: {formatTime(currentVideo.duration)}
                </p>
              )}
            </div>

            <button
              onClick={handleSaveToPlaylist}
              className="flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-neutral-800 px-4 py-3 text-sm font-medium transition hover:bg-neutral-700 active:scale-[0.98]"
            >
              <ListPlus size={19} />
              Save to Playlist
            </button>
          </div>

          {playlistId && playlistLoading && (
            <p className="mt-4 text-sm text-neutral-400">
              Loading playlist queue...
            </p>
          )}

          {playlistId && playlistError && (
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-red-500/30 bg-red-500/5 p-4 text-sm text-red-400">
              <span className="min-w-0 break-words">{playlistError}</span>
              <button
                className="font-medium underline"
                onClick={() => setPlaylistRetry((n) => n + 1)}
              >
                Retry
              </button>
            </div>
          )}

          {/* CUSTOM PLAYLIST: controls + queue in one card */}
          {inPlaylist && (
            <section className="mt-5 min-w-0 overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900">
              {/* Header */}
              <div className="p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/10">
                      <ListVideo size={21} className="text-red-500" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold">
                        {activePlaylist.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-neutral-400">
                        Video {currentIndex + 1} of{" "}
                        {activePlaylist.videos.length}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => navigate(`/playlists/${activePlaylist._id}`)}
                    className="flex shrink-0 items-center text-xs font-medium text-red-400"
                  >
                    View
                    <ChevronRight size={15} />
                  </button>
                </div>

                {/* Progress */}
                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-neutral-800">
                  <div
                    className="h-full rounded-full bg-red-600 transition-all"
                    style={{
                      width: `${((currentIndex + 1) / activePlaylist.videos.length) * 100}%`,
                    }}
                  />
                </div>

                {/* Prev / Next */}
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <button
                    disabled={currentIndex <= 0}
                    onClick={() => playPlaylistVideo(currentIndex - 1)}
                    className="flex items-center justify-center gap-2 rounded-xl bg-neutral-800 py-3 text-sm transition hover:bg-neutral-700 active:scale-[0.98] disabled:opacity-30"
                  >
                    <SkipBack size={17} />
                    Previous
                  </button>

                  <button
                    disabled={currentIndex >= activePlaylist.videos.length - 1}
                    onClick={() => playPlaylistVideo(currentIndex + 1)}
                    className="flex items-center justify-center gap-2 rounded-xl bg-red-600 py-3 text-sm font-medium transition hover:bg-red-500 active:scale-[0.98] disabled:opacity-30"
                  >
                    Next
                    <SkipForward size={17} />
                  </button>
                </div>

                <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm text-neutral-300">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-red-600"
                    checked={autoplayNext}
                    onChange={(e) => setAutoplayNext(e.target.checked)}
                  />
                  Autoplay next
                </label>
              </div>

              {/* Queue */}
              <div className="relative max-h-80 space-y-1 overflow-y-auto border-t border-neutral-800 p-2 sm:max-h-96">
                {activePlaylist.videos.map((item, index) => {
                  const active = index === currentIndex;
                  return (
                    <button
                      type="button"
                      key={item._id || item.videoId}
                      ref={active ? activeRowRef : null}
                      aria-current={active ? "true" : undefined}
                      onClick={() => playPlaylistVideo(index)}
                      className={`flex w-full min-w-0 items-center gap-3 rounded-xl p-2 text-left transition active:scale-[0.99] ${
                        active
                          ? "bg-red-500/15 text-red-400"
                          : "hover:bg-neutral-800"
                      }`}
                    >
                      <span className="flex w-5 shrink-0 justify-center text-xs text-neutral-400">
                        {active ? (
                          <CirclePlay size={17} className="text-red-400" />
                        ) : (
                          index + 1
                        )}
                      </span>
                      <img
                        loading="lazy"
                        className="aspect-video w-24 shrink-0 rounded-lg bg-neutral-800 object-cover sm:w-32"
                        src={
                          item.thumbnail ||
                          `https://i.ytimg.com/vi/${item.videoId}/mqdefault.jpg`
                        }
                        alt=""
                      />
                      <div className="min-w-0 flex-1">
                        <p
                          className={`line-clamp-2 break-words text-sm font-medium ${
                            active ? "" : "text-neutral-100"
                          }`}
                        >
                          {item.title || `Video ${index + 1}`}
                        </p>
                        <p className="mt-1 text-xs text-neutral-400">
                          {active
                            ? "Now playing"
                            : item.duration > 0
                              ? formatTime(item.duration)
                              : "Watch video"}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
        </>
      ) : loading ? (
        /* LOADING STATE */
        <div className="flex aspect-video min-h-[200px] flex-col items-center justify-center gap-4 rounded-2xl border border-neutral-800 bg-neutral-900">
          <LoaderCircle size={36} className="animate-spin text-red-500" />
          <p className="text-sm text-neutral-400">Loading content...</p>
        </div>
      ) : (
        /* EMPTY STATE */
        <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-neutral-800 bg-gradient-to-b from-neutral-900 to-neutral-950 p-6 text-center sm:aspect-video">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10 sm:h-20 sm:w-20">
            <CirclePlay size={36} className="text-red-500 sm:h-11 sm:w-11" />
          </div>
          <h2 className="text-lg font-semibold sm:text-xl">Ready to watch?</h2>
          <p className="max-w-xs text-sm text-neutral-400">
            Paste a YouTube video or playlist link to get started.
          </p>
        </div>
      )}

      {/* CONTINUE WATCHING */}
      {isAuthenticated && (
        <ContinueWatching key={user?._id} refreshKey={refreshKey} />
      )}

      {/* SAVE TO PLAYLIST MODAL */}
      {saveModalOpen && currentVideo && isAuthenticated && (
        <SaveToPlaylist
          video={currentVideo}
          onClose={() => setSaveModalOpen(false)}
        />
      )}
    </div>
  );
}