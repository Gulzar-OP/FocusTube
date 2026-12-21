import { useEffect, useRef, useState } from "react";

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
import { Maximize, Minimize } from "lucide-react";

// Keep these props stable so react-youtube does not recreate the iframe.
const OPTS = {
  width: "100%",
  height: "100%",
  playerVars: { autoplay: 0, playsinline: 1, rel: 0 },
};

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
  const videoId = video?.videoId;
  const stop = () => {
    clearInterval(timer.current);
    timer.current = null;
  };
  const [isPlaying, setIsPlaying] = useState(false);

    const {
        preferences,
        updatePreference
    } = usePlayerPreferences();
      useWakeLock(
    isPlaying && preferences.keepScreenAwake
);
const restorePreferences = (target) => {
    try {
        target.setVolume(preferences.volume);

        if (preferences.muted) {
            target.mute();
        } else {
            target.unMute();
        }

        const availableRates =
            target.getAvailablePlaybackRates();

        if (
            availableRates.includes(
                preferences.playbackRate
            )
        ) {
            target.setPlaybackRate(
                preferences.playbackRate
            );
        }

    } catch (error) {
        console.warn(
            "Unable to restore player preferences",
            error
        );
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

    onReady: e => {
        player.current = e.target;

        restorePreferences(e.target);

        setReady(true);
    },

    onStateChange: e => {
        const state = e.data;

        setIsPlaying(state === 1 || state === 3);

        if (state === 1) {
            const target = e.target;

            const availableRates =
                target.getAvailablePlaybackRates();

            if (
                availableRates.includes(
                    preferences.playbackRate
                ) &&
                target.getPlaybackRate() !==
                    preferences.playbackRate
            ) {
                target.setPlaybackRate(
                    preferences.playbackRate
                );
            }

            handlePlay(e);
        }

        if (state === 2) {
            stop();

            if (!session.current?.ended) {
                snapshot(session.current);
            }
        }

        if (state === 0) {
            handleEnd(e);
        }
    },

    onPlaybackRateChange: e => {
        updatePreference("playbackRate", e.data);
    },

    onError: e => {
        stop();

        setIsPlaying(false);

        setNotice(
            `YouTube playback error (${e.data})`
        );
    }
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
            ["onReady", "onStateChange", "onError"].map((name) => [
              name,
              (event) => {
                if (!cancelled) events.current[name]?.(event);
              },
            ]),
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

  return (
    <div
      ref={container}
      className={`w-full min-w-0 ${fullscreen ? "h-full bg-black flex flex-col justify-center" : ""}`}
    >
      <div
        className={
          fullscreen
            ? "flex-1 min-h-0 w-full"
            : "w-full aspect-video bg-black rounded-xl overflow-hidden"
        }
      >
        <div
          ref={host}
          className="w-full h-full [&>iframe]:w-full [&>iframe]:h-full"
        />
      </div>
      <div className="flex items-center justify-end gap-3 p-2 bg-neutral-950 text-white">
        {notice && (
          <p role="status" className="flex-1 text-xs text-neutral-400">
            {notice}
          </p>
        )}
        <button
          type="button"
          onClick={toggleFullscreen}
          className="flex items-center gap-2 rounded-lg bg-neutral-800 px-3 py-2 text-sm"
        >
          {fullscreen ? <Minimize size={17} /> : <Maximize size={17} />}
          {fullscreen ? "Exit fullscreen" : "FocusTube fullscreen"}
        </button>
        <div className="flex flex-wrap items-center gap-4
                p-3 mt-3 bg-neutral-900
                border border-neutral-800 rounded-xl">

    {/* Playback Speed */}

    <div className="flex items-center gap-2">

        <span className="text-xs text-neutral-400">
            Speed
        </span>

        <select
            value={preferences.playbackRate}
            onChange={e => {
                const rate = Number(e.target.value);

                player.current?.setPlaybackRate(rate);
            }}
            className="bg-neutral-800 rounded-lg
                       px-3 py-2 text-sm"
        >
            {[0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2]
                .map(rate => (
                    <option key={rate} value={rate}>
                        {rate}x
                    </option>
                ))}
        </select>

    </div>

    {/* Volume */}

    <div className="flex items-center gap-3">

        <span className="text-xs text-neutral-400">
            Volume
        </span>

        <input
            type="range"
            min="0"
            max="100"
            value={preferences.volume}
            onChange={e => {
                const volume = Number(e.target.value);

                player.current?.setVolume(volume);

                updatePreference("volume", volume);
            }}
            className="w-24 accent-red-600"
        />

        <span className="text-xs">
            {preferences.volume}%
        </span>

    </div>

    {/* Mute Button */}

    <button
        onClick={() => {
            const muted = !preferences.muted;

            if (muted) {
                player.current?.mute();
            } else {
                player.current?.unMute();
            }

            updatePreference("muted", muted);
        }}
        className="px-3 py-2 bg-neutral-800
                   rounded-lg text-xs"
    >
        {preferences.muted ? "Unmute" : "Mute"}
    </button>

</div>
      </div>
    </div>
  );
}
