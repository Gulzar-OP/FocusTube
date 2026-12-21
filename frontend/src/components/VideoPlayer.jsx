import { useEffect, useRef, useState } from "react";
import { Maximize, Minimize, Volume1, Volume2, VolumeX } from "lucide-react";

import useWakeLock from "../hooks/useWakeLock";
import usePlayerPreferences from "../hooks/usePlayerPreferences";

let apiPromise;
function loadYouTubeAPI() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!apiPromise)
    apiPromise = new Promise((resolve, reject) => {
      const previous = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        try {
          previous?.();
        } finally {
          resolve(window.YT);
        }
      };
      let script = document.querySelector(
        'script[src="https://www.youtube.com/iframe_api"]',
      );
      if (!script) {
        script = document.createElement("script");
        script.src = "https://www.youtube.com/iframe_api";
        document.head.appendChild(script);
      }
      script.addEventListener(
        "error",
        () => {
          apiPromise = null;
          reject(new Error("YouTube API failed to load"));
        },
        { once: true },
      );
    });
  return apiPromise;
}

// Keep these props stable so react-youtube does not recreate the iframe.
const OPTS = {
  width: "100%",
  height: "100%",
  playerVars: { autoplay: 0, playsinline: 1, rel: 0 },
};

const SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

export default function VideoPlayer({
  video,
  startAt = 0,
  reloadKey = 0,
  onVideoPlay,
  onProgress,
  onVideoEnd,
}) {
  const container = useRef(null);
  const host = useRef(null);
  const events = useRef({});
  const player = useRef(null);
  const session = useRef(null);
  const timer = useRef(null);
  const callbacks = useRef({});
  callbacks.current = { onVideoPlay, onProgress, onVideoEnd };
  const [ready, setReady] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [notice, setNotice] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);
  const videoId = video?.videoId;

  const { preferences, updatePreference } = usePlayerPreferences();
  useWakeLock(isPlaying && preferences.keepScreenAwake);

  const stop = () => {
    clearInterval(timer.current);
    timer.current = null;
  };

  const restorePreferences = (target) => {
    try {
      target.setVolume(preferences.volume);
      if (preferences.muted) target.mute();
      else target.unMute();

      const availableRates = target.getAvailablePlaybackRates();
      if (availableRates.includes(preferences.playbackRate)) {
        target.setPlaybackRate(preferences.playbackRate);
      }
    } catch (error) {
      console.warn("Unable to restore player preferences", error);
    }
  };

  function snapshot(s, ended = false) {
    if (!s || !player.current) return;
    try {
      const p = player.current;
      if (p.getVideoData?.()?.video_id !== s.id) return;
      const duration = p.getDuration(),
        progress = p.getCurrentTime();
      if (
        !Number.isFinite(duration) ||
        duration <= 0 ||
        !Number.isFinite(progress)
      )
        return;
      const data = {
        videoId: s.id,
        duration: Math.ceil(duration),
        progress: ended ? Math.ceil(duration) : Math.floor(progress),
        ended,
      };
      if (s.recorded) callbacks.current.onProgress?.(data);
      else if (s.pending) s.pendingProgress = data;
    } catch (e) {
      console.error("Progress save failed", e);
    }
  }

  useEffect(() => {
    if (!ready || !videoId || !player.current) return;
    const old = session.current;
    if (old && !old.ended) snapshot(old);
    stop();
    session.current = {
      id: videoId,
      recorded: false,
      pending: false,
      ended: false,
    };
    setNotice("");
    try {
      player.current.loadVideoById({
        videoId,
        startSeconds: Math.max(0, Number(startAt) || 0),
      });
    } catch (error) {
      setNotice("Unable to load video. Try again.");
      console.error(error);
    }
  }, [ready, videoId, startAt, reloadKey]);

  async function handlePlay(event) {
    const s = session.current;
    if (!s || event.target.getVideoData?.()?.video_id !== s.id) return;
    s.ended = false;
    if (!s.recorded && !s.pending) {
      s.pending = true;
      const save = callbacks.current.onProgress;
      try {
        s.recorded =
          (await callbacks.current.onVideoPlay?.({
            videoId: s.id,
            title: event.target.getVideoData?.()?.title || "YouTube Video",
            duration: event.target.getDuration() || 0,
          })) === true;
        if (s.recorded && s.pendingProgress) save?.(s.pendingProgress);
      } catch (e) {
        console.error("History save failed", e);
      } finally {
        s.pending = false;
        s.pendingProgress = null;
      }
    }
    if (session.current !== s) return;
    stop();
    if (!s.ended && event.target.getPlayerState() === 1)
      timer.current = setInterval(() => snapshot(s), 15000);
  }

  function handleEnd(event) {
    const s = session.current;
    if (!s || s.ended || event.target.getVideoData?.()?.video_id !== s.id)
      return;
    stop();
    snapshot(s, true);
    s.ended = true;
    callbacks.current.onVideoEnd?.(s.id);
  }

  useEffect(() => {
    function changed() {
      const active = document.fullscreenElement === container.current;
      setFullscreen(active);
      if (!active) {
        try {
          screen.orientation?.unlock?.();
        } catch {}
      }
    }
    document.addEventListener("fullscreenchange", changed);
    return () => {
      document.removeEventListener("fullscreenchange", changed);
      stop();
      session.current = null;
      try {
        screen.orientation?.unlock?.();
      } catch {}
    };
  }, []);

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement === container.current) {
        await document.exitFullscreen();
        return;
      }
      if (!container.current?.requestFullscreen) {
        setNotice("Use the YouTube fullscreen button on this device.");
        return;
      }
      await container.current.requestFullscreen();
      if (window.matchMedia("(pointer: coarse)").matches) {
        try {
          await screen.orientation?.lock?.("landscape");
        } catch {
          setNotice("Auto rotation is not supported on this device.");
        }
      }
    } catch {
      setNotice("Fullscreen unavailable. Try the YouTube fullscreen button.");
    }
  }

  events.current = {
    onReady: (e) => {
      player.current = e.target;
      restorePreferences(e.target);
      setReady(true);
    },

    onStateChange: (e) => {
      const state = e.data;
      setIsPlaying(state === 1 || state === 3);

      if (state === 1) {
        const target = e.target;
        const availableRates = target.getAvailablePlaybackRates();
        if (
          availableRates.includes(preferences.playbackRate) &&
          target.getPlaybackRate() !== preferences.playbackRate
        ) {
          target.setPlaybackRate(preferences.playbackRate);
        }
        handlePlay(e);
      }

      if (state === 2) {
        stop();
        if (!session.current?.ended) snapshot(session.current);
      }

      if (state === 0) handleEnd(e);
    },

    onPlaybackRateChange: (e) => {
      updatePreference("playbackRate", e.data);
    },

    onError: (e) => {
      stop();
      setIsPlaying(false);
      setNotice(`YouTube playback error (${e.data})`);
    },
  };

  useEffect(() => {
    let cancelled = false;
    let instance;
    const root = host.current;
    loadYouTubeAPI()
      .then((YT) => {
        if (cancelled || !root?.isConnected) return;
        const mount = document.createElement("div");
        root.appendChild(mount);
        instance = new YT.Player(mount, {
          ...OPTS,
          events: Object.fromEntries(
            ["onReady", "onStateChange", "onPlaybackRateChange", "onError"].map(
              (name) => [
                name,
                (event) => {
                  if (!cancelled) events.current[name]?.(event);
                },
              ],
            ),
          ),
        });
      })
      .catch((error) => {
        if (!cancelled) setNotice(error.message);
      });
    return () => {
      cancelled = true;
      stop();
      player.current = null;
      session.current = null;
      try {
        instance?.destroy();
      } catch (error) {
        console.warn("Player cleanup", error);
      }
      root?.replaceChildren();
    };
  }, []);

  const changeRate = (rate) => {
    player.current?.setPlaybackRate(rate);
    updatePreference("playbackRate", rate);
  };

  const changeVolume = (volume) => {
    player.current?.setVolume(volume);
    updatePreference("volume", volume);
    if (volume > 0 && preferences.muted) {
      player.current?.unMute();
      updatePreference("muted", false);
    }
  };

  const toggleMute = () => {
    const muted = !preferences.muted;
    if (muted) player.current?.mute();
    else player.current?.unMute();
    updatePreference("muted", muted);
  };

  const silent = preferences.muted || preferences.volume === 0;
  const VolumeIcon = silent
    ? VolumeX
    : preferences.volume < 50
      ? Volume1
      : Volume2;

  return (
    <div
      ref={container}
      className={`w-full min-w-0 ${
        fullscreen ? "relative flex h-full flex-col justify-center bg-black" : ""
      }`}
    >
      {/* Video */}
      <div
        className={
          fullscreen
            ? "min-h-0 w-full flex-1"
            : "aspect-video w-full overflow-hidden bg-black shadow-lg shadow-black/40 sm:rounded-2xl"
        }
      >
        <div
          ref={host}
          className="h-full w-full [&>iframe]:h-full [&>iframe]:w-full"
        />
      </div>

      {/* Fullscreen: only a small floating exit button */}
      {fullscreen && (
        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label="Exit fullscreen"
          className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur active:scale-95"
        >
          <Minimize size={18} />
        </button>
      )}

      {/* Controls */}
      {!fullscreen && (
        <div className="mt-3 space-y-3 rounded-2xl border border-neutral-800 bg-neutral-900/80 p-3 text-white backdrop-blur sm:p-4">
          {notice && (
            <p
              role="status"
              className="rounded-lg bg-neutral-800/70 px-3 py-2 text-xs text-neutral-300"
            >
              {notice}
            </p>
          )}

          {/* Speed */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wide text-neutral-400">
                Speed
              </span>
              <span className="text-xs font-semibold text-red-400">
                {preferences.playbackRate}x
              </span>
            </div>
            <div
              className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1
                         [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {SPEEDS.map((rate) => {
                const active = preferences.playbackRate === rate;
                return (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => changeRate(rate)}
                    className={`h-9 shrink-0 rounded-full px-4 text-sm font-medium transition active:scale-95 ${
                      active
                        ? "bg-red-600 text-white shadow shadow-red-900/50"
                        : "bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
                    }`}
                  >
                    {rate}x
                  </button>
                );
              })}
            </div>
          </div>

          {/* Volume + fullscreen */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={silent ? "Unmute" : "Mute"}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-neutral-800 transition hover:bg-neutral-700 active:scale-95"
            >
              <VolumeIcon size={18} />
            </button>

            <input
              type="range"
              min="0"
              max="100"
              value={preferences.muted ? 0 : preferences.volume}
              onChange={(e) => changeVolume(Number(e.target.value))}
              aria-label="Volume"
              className="h-2 min-w-0 flex-1 cursor-pointer accent-red-600"
            />

            <span className="w-9 shrink-0 text-right text-xs tabular-nums text-neutral-400">
              {preferences.muted ? 0 : preferences.volume}%
            </span>

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label="Fullscreen"
              className="flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-neutral-800 px-3 text-sm transition hover:bg-neutral-700 active:scale-95 sm:px-4"
            >
              <Maximize size={17} />
              <span className="hidden sm:inline">Fullscreen</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}