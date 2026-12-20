import { Link } from "react-router-dom";

import { Play, Trash2, Clock, Eye } from "lucide-react";

export default function HistoryCard({ item, onDelete }) {
  const watchedAt = new Date(item.lastWatchedAt).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const percentage =
    item.duration > 0
      ? Math.min(100, (item.progress / item.duration) * 100)
      : 0;

  return (
    <article
      className="flex flex-col
                            sm:flex-row gap-4
                            bg-neutral-900
                            border border-neutral-800
                            rounded-xl p-3
                            hover:border-neutral-700
                            transition-colors"
    >
      {/* Thumbnail */}

      <Link
        to={`/?v=${item.videoId}`}
        className="relative group
                           w-full sm:w-52 shrink-0
                           aspect-video rounded-lg
                           overflow-hidden bg-black"
      >
        <img
          src={item.thumbnail}
          alt={item.title}
          loading="lazy"
          className="w-full h-full object-cover"
        />
        <div
          className="absolute bottom-0 left-0
                right-0 h-1 bg-neutral-600"
        >
          <div
            className="h-full bg-red-600"
            style={{
              width: `${percentage}%`,
            }}
          />
        </div>

        <div
          className="absolute inset-0
                                bg-black/30
                                flex items-center justify-center
                                opacity-0 group-hover:opacity-100
                                transition-opacity"
        >
          <div
            className="w-12 h-12 rounded-full
                                    bg-red-600 flex
                                    items-center justify-center"
          >
            <Play size={22} fill="white" className="text-white" />
          </div>
        </div>
      </Link>

      {/* Video Information */}
      <div className="mt-3">

    {item.isCompleted ? (

        <span className="text-xs text-green-500">

            Completed

        </span>

    ) : (

        <span className="text-xs text-neutral-400">

            {Math.floor(percentage)}% watched

        </span>

    )}

</div>

      <div className="flex-1 min-w-0">
        <Link
          to={`/?v=${item.videoId}`}
          className="font-semibold
                               hover:text-red-500
                               line-clamp-2 break-words"
        >
          {item.title}
        </Link>

        <div
          className="flex flex-wrap
                                gap-3 mt-3
                                text-xs text-neutral-400"
        >
          <span className="flex items-center gap-1">
            <Clock size={14} />

            {watchedAt}
          </span>

          <span className="flex items-center gap-1">
            <Eye size={14} />
            {item.watchCount} plays
          </span>
        </div>

        <Link
          to={`/?v=${item.videoId}`}
          className="inline-flex items-center
                               gap-2 mt-4 text-sm
                               font-medium text-red-500"
        >
          <Play size={16} />
          Watch Again
        </Link>
      </div>

      {/* Delete Button */}

      <button
        onClick={() => onDelete(item._id)}
        aria-label="Remove from history"
        className="self-end sm:self-start
                           p-2 rounded-lg
                           text-neutral-400
                           hover:bg-red-500/10
                           hover:text-red-500"
      >
        <Trash2 size={19} />
      </button>
    </article>
  );
}
