import { Link } from "react-router-dom";
import { Play, Clock } from "lucide-react";

import { formatTime } from "../utils/formatTime";

export default function ContinueWatchingCard({
    video
}) {

    const percentage = video.duration > 0
        ? Math.min(
            100,
            (video.progress / video.duration) * 100
        )
        : 0;

    const remainingTime = Math.max(
        0,
        video.duration - video.progress
    );

    return (
        <Link
            to={`/?v=${video.videoId}`}
            className="group block min-w-0
                       bg-neutral-900
                       border border-neutral-800
                       rounded-xl overflow-hidden
                       hover:border-neutral-600
                       transition-colors"
        >

            {/* Thumbnail */}

            <div className="relative aspect-video
                            bg-black overflow-hidden">

                <img
                    src={video.thumbnail}
                    alt={video.title}
                    loading="lazy"
                    className="w-full h-full
                               object-cover
                               group-hover:scale-105
                               transition-transform
                               duration-300"
                />

                <div className="absolute inset-0
                                bg-black/25 flex
                                items-center justify-center">

                    <div className="w-12 h-12
                                    rounded-full
                                    bg-black/70 flex
                                    items-center justify-center
                                    group-hover:bg-red-600
                                    transition-colors">

                        <Play
                            size={22}
                            fill="white"
                            className="text-white"
                        />

                    </div>

                </div>

                <span className="absolute bottom-3
                                 right-2 bg-black/80
                                 rounded px-2 py-1
                                 text-xs">

                    {formatTime(video.duration)}

                </span>

                {/* Progress Bar */}

                <div className="absolute bottom-0
                                left-0 right-0 h-1
                                bg-neutral-600">

                    <div
                        className="h-full bg-red-600"
                        style={{
                            width: `${percentage}%`
                        }}
                    />

                </div>

            </div>

            {/* Video Details */}

            <div className="p-4">

                <h3 className="font-semibold
                               text-sm line-clamp-2
                               break-words">

                    {video.title}

                </h3>

                <div className="flex items-center
                                justify-between
                                gap-2 mt-3
                                text-xs text-neutral-400">

                    <span className="flex
                                     items-center gap-1">

                        <Clock size={13} />

                        {formatTime(remainingTime)} left

                    </span>

                    <span>
                        {Math.floor(percentage)}%
                    </span>

                </div>

                <div className="mt-4 flex
                                items-center gap-2
                                text-red-500
                                text-sm font-medium">

                    <Play size={15} />

                    Resume Watching

                </div>

            </div>

        </Link>
    );
}