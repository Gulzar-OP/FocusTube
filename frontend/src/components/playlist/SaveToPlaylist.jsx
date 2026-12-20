import { useEffect, useState } from "react";

import {
    X,
    Plus,
    ListVideo,
    LoaderCircle
} from "lucide-react";

import toast from "react-hot-toast";

import PlaylistModal from "./PlaylistModal";

import {
    getPlaylistsAPI,
    addVideoToPlaylistAPI
} from "../../services/playlistApi";

export default function SaveToPlaylist({
    video,
    onClose
}) {

    const [playlists, setPlaylists] = useState([]);

    const [selected, setSelected] = useState([]);

    const [loading, setLoading] = useState(true);

    const [saving, setSaving] = useState(false);

    const [createOpen, setCreateOpen] = useState(false);

    const [error, setError] = useState("");

    useEffect(() => {

        let active = true;

        getPlaylistsAPI()
            .then(response => {
                if (active) setPlaylists(response.data);
            })
            .catch(error => {
                if (active) {
                    setError(
                        error.response?.data?.message ||
                        "Unable to load playlists"
                    );
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };

    }, []);


    const togglePlaylist = (id) => {

        setSelected(prev =>
            prev.includes(id)
                ? prev.filter(item => item !== id)
                : [...prev, id]
        );
    };


    const handleSave = async () => {

        if (!selected.length || saving) return;

        try {

            setSaving(true);

            const results = await Promise.allSettled(
                selected.map(id =>
                    addVideoToPlaylistAPI(id, {
                        videoId: video.videoId,
                        title: video.title,
                        duration: video.duration
                    })
                )
            );

            let added = 0;
            let duplicates = 0;
            const failedIds = [];

            results.forEach((result, index) => {

                if (result.status === "fulfilled") {
                    added++;
                } else if (
                    result.reason?.response?.status === 409
                ) {
                    duplicates++;
                } else {
                    failedIds.push(selected[index]);
                }
            });

            if (added) {
                toast.success(
                    `Added to ${added} playlist(s)`
                );
            }

            if (duplicates) {
                toast(
                    `Already saved in ${duplicates} playlist(s)`
                );
            }

            if (failedIds.length) {

                toast.error(
                    `Failed to save to ${failedIds.length} playlist(s)`
                );

                setSelected(failedIds);

            } else {

                onClose();
            }

        } finally {

            setSaving(false);
        }
    };


    return (
        <>
            <div className="fixed inset-0 z-[90]
                            bg-black/70 backdrop-blur-sm
                            flex items-center justify-center p-4">

                <div className="w-full max-w-md
                                bg-[#171717]
                                border border-neutral-800
                                rounded-2xl p-5">

                    <div className="flex items-center
                                    justify-between mb-5">

                        <h2 className="text-xl font-bold">
                            Save to Playlist
                        </h2>

                        <button
                            onClick={onClose}
                            disabled={saving}
                            aria-label="Close"
                        >
                            <X size={22} />
                        </button>

                    </div>

                    <div className="max-h-[40dvh]
                                    overflow-y-auto space-y-2">

                        {loading ? (

                            <div className="py-10 flex justify-center">

                                <LoaderCircle
                                    className="animate-spin text-red-500"
                                />

                            </div>

                        ) : error ? (

                            <p className="text-red-400 text-sm">
                                {error}
                            </p>

                        ) : playlists.length === 0 ? (

                            <p className="text-neutral-400
                                          text-sm py-5 text-center">

                                Create your first playlist.

                            </p>

                        ) : playlists.map(item => (

                            <label
                                key={item._id}
                                className="flex items-center
                                           gap-3 p-3 rounded-xl
                                           bg-neutral-900
                                           cursor-pointer"
                            >

                                <input
                                    type="checkbox"
                                    checked={selected.includes(item._id)}
                                    onChange={() =>
                                        togglePlaylist(item._id)
                                    }
                                    disabled={saving}
                                    className="accent-red-600
                                               w-4 h-4 shrink-0"
                                />

                                <ListVideo
                                    size={19}
                                    className="shrink-0 text-neutral-400"
                                />

                                <span className="text-sm truncate">

                                    {item.name}

                                </span>

                            </label>

                        ))}

                    </div>

                    <button
                        onClick={() => setCreateOpen(true)}
                        disabled={saving}
                        className="flex items-center gap-2
                                   text-red-500 text-sm mt-5"
                    >

                        <Plus size={18} />

                        Create New Playlist

                    </button>

                    <button
                        onClick={handleSave}
                        disabled={!selected.length || saving}
                        className="w-full mt-5 py-3
                                   bg-red-600 rounded-xl
                                   font-semibold
                                   disabled:opacity-50"
                    >

                        {saving
                            ? "Saving..."
                            : `Save to ${selected.length} Playlist(s)`}

                    </button>

                </div>

            </div>

            {createOpen && (

                <PlaylistModal
                    onClose={() => setCreateOpen(false)}
                    onSuccess={playlist => {

                        setPlaylists(prev => [
                            {
                                ...playlist,
                                videoCount: 0
                            },
                            ...prev
                        ]);

                        setSelected(prev => [
                            ...prev,
                            playlist._id
                        ]);
                    }}
                />

            )}

        </>
    );
}