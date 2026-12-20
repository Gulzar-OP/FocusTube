import { Link } from "react-router-dom";

import {
  Play,
  Trash2,
  Clock3,
  CheckCircle2,
  RotateCcw,
  Eye,
  CalendarDays,
} from "lucide-react";

import { formatTime } from "../utils/formatTime";

// ==========================================
// FORMAT WATCHED DATE
// ==========================================

function formatWatchedDate(date) {
  if (!date) return "Not watched yet";

  const watched = new Date(date);

  if (Number.isNaN(watched.getTime())) {
    return "Unknown date";
  }

  const today = new Date();

  const yesterday = new Date();

  yesterday.setDate(today.getDate() - 1);

  if (watched.toDateString() === today.toDateString()) {
    return "Today";
  }

  if (watched.toDateString() === yesterday.toDateString()) {
    return "Yesterday";
  }

  return watched.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// ==========================================
// HISTORY CARD
// ==========================================

export default function HistoryCard({
  item,
  onDelete,
  view = "grid",
  disabled = false,
}) {
  const duration = Math.max(0, Number(item.duration) || 0);

  const progress = Math.max(0, Number(item.progress) || 0);

  const isCompleted = Boolean(item.isCompleted);

  const percentage = isCompleted
    ? 100
    : duration > 0
      ? Math.min(100, Math.round((progress / duration) * 100))
      : 0;

  const thumbnail =
    item.thumbnail || `https://i.ytimg.com/vi/${item.videoId}/hqdefault.jpg`;

  const title = item.title || "YouTube Video";

  const videoLink = `/?v=${item.videoId}`;

  const isList = view === "list";

  const remaining = Math.max(0, duration - progress);

  const watchedDate = formatWatchedDate(item.lastWatchedAt);

  // ==========================================
  // JSX
  // ==========================================

  return (
    <article
      className={`group relative
                             min-w-0 overflow-hidden
                             rounded-2xl
                             bg-neutral-900/80
                             border border-neutral-800
                             hover:border-neutral-600
                             transition-all duration-300
                             hover:shadow-lg
                             ${
                               isList
                                 ? "flex items-start sm:items-center gap-3 sm:gap-4 p-3"
                                 : "flex flex-col h-full"
                             }`}
    >
      {/* THUMBNAIL */}

      <Link
        to={videoLink}
        aria-label={`Play ${title}`}
        className={`relative block
                            aspect-video overflow-hidden
                            bg-neutral-800 shrink-0
                            ${
                              isList
                                ? "w-28 sm:w-44 md:w-52 rounded-xl"
                                : "w-full"
                            }`}
      >
        <img
          src={thumbnail}
          alt={title}
          loading="lazy"
          className="w-full h-full
                               object-cover
                               transition-transform
                               duration-500
                               group-hover:scale-105"
        />

        {/* PLAY OVERLAY */}

        <div
          className="absolute inset-0
                                bg-black/30
                                opacity-0
                                group-hover:opacity-100
                                group-focus-within:opacity-100
                                transition-opacity
                                flex items-center
                                justify-center"
        >
          <div
            className="w-11 h-11
                                    sm:w-14 sm:h-14
                                    rounded-full
                                    bg-red-600
                                    flex items-center
                                    justify-center
                                    shadow-xl"
          >
            <Play size={24} fill="white" className="text-white ml-1" />
          </div>
        </div>

        {/* COMPLETED BADGE */}

        {isCompleted && !isList && (
          <div
            className="absolute top-3 left-3
                                    flex items-center gap-1.5
                                    px-2.5 py-1.5
                                    rounded-lg
                                    bg-black/80
                                    text-green-400
                                    text-[11px]
                                    font-medium"
          >
            <CheckCircle2 size={13} />
            Completed
          </div>
        )}

        {/* DURATION */}

        {duration > 0 && (
          <span
            className="absolute
                                     bottom-2 right-2
                                     bg-black/90
                                     px-1.5 py-1
                                     rounded
                                     text-white
                                     text-[10px]
                                     sm:text-xs
                                     font-medium
                                     tabular-nums"
          >
            {formatTime(duration)}
          </span>
        )}

        {/* WATCH PROGRESS */}

        {percentage > 0 && (
          <div
            className="absolute
                                    bottom-0 left-0
                                    right-0 h-1
                                    bg-white/20"
          >
            <div
              className={`h-full
                                        transition-all
                                        ${
                                          isCompleted
                                            ? "bg-green-500"
                                            : "bg-red-600"
                                        }`}
              style={{
                width: `${percentage}%`,
              }}
            />
          </div>
        )}
      </Link>

      {/* DELETE BUTTON - GRID */}

      {!isList && (
        <button
          type="button"
          onClick={() => onDelete(item._id)}
          disabled={disabled}
          title="Remove from history"
          aria-label={`Remove ${title} from history`}
          className="absolute top-3 right-3
                               z-10 p-2.5
                               rounded-lg
                               bg-black/75
                               backdrop-blur-sm
                               text-neutral-300
                               hover:text-white
                               hover:bg-red-600
                               disabled:opacity-40
                               transition-colors"
        >
          <Trash2 size={16} />
        </button>
      )}

      {/* VIDEO INFORMATION */}

      <div
        className={`flex flex-col
                             flex-1 min-w-0
                             ${isList ? "py-0.5 sm:py-1" : "p-4"}`}
      >
        <div
          className="flex items-start
                                justify-between gap-2"
        >
          <Link to={videoLink} className="min-w-0 flex-1">
            <h3
              className={`font-semibold
                                        leading-relaxed
                                        line-clamp-2
                                        break-words
                                        hover:text-red-400
                                        transition-colors
                                        ${
                                          isList
                                            ? "text-xs sm:text-base"
                                            : "text-sm sm:text-base"
                                        }`}
            >
              {title}
            </h3>
          </Link>

          {/* DELETE BUTTON - LIST */}

          {isList && (
            <button
              type="button"
              onClick={() => onDelete(item._id)}
              disabled={disabled}
              title="Remove from history"
              aria-label={`Remove ${title} from history`}
              className="p-2 rounded-lg
                                       text-neutral-500
                                       hover:text-red-400
                                       hover:bg-red-500/10
                                       disabled:opacity-40
                                       shrink-0
                                       transition-colors"
            >
              <Trash2 size={17} />
            </button>
          )}
        </div>

        {/* WATCHED DATE AND COUNT */}

        <div
          className="flex flex-wrap
                                items-center
                                gap-x-3 gap-y-2
                                mt-3
                                text-[11px]
                                text-neutral-500"
        >
          <span className="flex items-center gap-1.5">
            <CalendarDays size={13} />

            {watchedDate}
          </span>

          <span className="flex items-center gap-1.5">
            <Eye size={14} />
            {item.watchCount || 0} views
          </span>
        </div>

        {/* WATCH PROGRESS DETAILS */}

        {duration > 0 && (
          <div className="mt-4">
            <div
              className="flex flex-wrap
                                        items-center
                                        justify-between
                                        gap-1 mb-2
                                        text-[11px]"
            >
              <span
                className={isCompleted ? "text-green-400" : "text-neutral-400"}
              >
                {isCompleted ? "Completed" : `${percentage}% watched`}
              </span>

              <span className="text-neutral-500">
                {isCompleted
                  ? formatTime(duration)
                  : `${formatTime(remaining)} left`}
              </span>
            </div>

            <div
              className="h-1.5 w-full
                                        rounded-full
                                        bg-neutral-800
                                        overflow-hidden"
            >
              <div
                className={`h-full
                                            rounded-full
                                            ${
                                              isCompleted
                                                ? "bg-green-500"
                                                : "bg-red-600"
                                            }`}
                style={{
                  width: `${percentage}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* ACTION BUTTON */}

        <div
          className={`flex items-center
                                 mt-auto
                                 ${isList ? "pt-3" : "pt-4"}`}
        >
          <Link
            to={videoLink}
            className={`flex items-center
                                    justify-center
                                    gap-2
                                    rounded-xl
                                    text-xs font-medium
                                    transition-colors
                                    ${isList ? "px-3 py-2" : "w-full px-4 py-3"}
                                    ${
                                      isCompleted
                                        ? "bg-neutral-800 hover:bg-neutral-700 text-neutral-300"
                                        : "bg-red-500/10 hover:bg-red-500/20 text-red-400"
                                    }`}
          >
            {isCompleted ? (
              <RotateCcw size={15} />
            ) : progress > 0 ? (
              <Clock3 size={15} />
            ) : (
              <Play size={15} />
            )}

            {isCompleted
              ? "Watch Again"
              : progress > 0
                ? "Continue Watching"
                : "Watch Video"}
          </Link>
        </div>
      </div>
    </article>
  );
}
