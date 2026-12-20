import { Link } from "react-router-dom";

import {
    ListVideo,
    Pencil,
    Trash2
} from "lucide-react";

export default function PlaylistCard({
    playlist,
    onEdit,
    onDelete
}) {

    return (
        <article className="min-w-0 bg-neutral-900
                            border border-neutral-800
                            rounded-xl overflow-hidden">

            <Link
                to={`/playlists/${playlist._id}`}
                className="relative block aspect-video
                           bg-neutral-800 overflow-hidden"
            >

                {playlist.thumbnail ? (

                    <img
                        src={playlist.thumbnail}
                        alt={playlist.name}
                        loading="lazy"
                        className="w-full h-full object-cover"
                    />

                ) : (

                    <div className="w-full h-full
                                    flex items-center
                                    justify-center">

                        <ListVideo
                            size={60}
                            className="text-neutral-500"
                        />

                    </div>

                )}

                <div className="absolute bottom-2 right-2
                                bg-black/80 rounded-lg
                                px-3 py-2 flex
                                items-center gap-2 text-xs">

                    <ListVideo size={16} />

                    {playlist.videoCount || 0} videos

                </div>

            </Link>

            <div className="p-4">

                <Link
                    to={`/playlists/${playlist._id}`}
                    className="font-semibold hover:text-red-500
                               line-clamp-2 break-words"
                >
                    {playlist.name}
                </Link>

                <p className="text-xs text-neutral-400
                              mt-2 line-clamp-2">

                    {playlist.description || "No description"}

                </p>

                <div className="flex items-center
                                justify-between mt-4">

                    <Link
                        to={`/playlists/${playlist._id}`}
                        className="text-red-500 text-sm font-medium"
                    >
                        View Playlist
                    </Link>

                    <div className="flex items-center gap-2">

                        <button
                            onClick={() => onEdit(playlist)}
                            aria-label="Edit playlist"
                            className="p-2 rounded-lg
                                       hover:bg-neutral-800"
                        >
                            <Pencil size={17} />
                        </button>

                        <button
                            onClick={() => onDelete(playlist._id)}
                            aria-label="Delete playlist"
                            className="p-2 rounded-lg
                                       text-red-500
                                       hover:bg-red-500/10"
                        >
                            <Trash2 size={17} />
                        </button>

                    </div>

                </div>

            </div>

        </article>
    );
}