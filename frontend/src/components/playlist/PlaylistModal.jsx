import { useState } from "react";
import { X, LoaderCircle } from "lucide-react";
import toast from "react-hot-toast";

import {
    createPlaylistAPI,
    updatePlaylistAPI
} from "../../services/playlistApi";

export default function PlaylistModal({
    playlist = null,
    onClose,
    onSuccess
}) {

    const [name, setName] = useState(
        playlist?.name || ""
    );

    const [description, setDescription] = useState(
        playlist?.description || ""
    );

    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {

        e.preventDefault();

        if (!name.trim()) {
            return toast.error("Enter playlist name");
        }

        try {

            setLoading(true);

            const data = {
                name: name.trim(),
                description: description.trim()
            };

            const response = playlist
                ? await updatePlaylistAPI(playlist._id, data)
                : await createPlaylistAPI(data);

            toast.success(
                playlist
                    ? "Playlist updated"
                    : "Playlist created"
            );

            onSuccess?.(response.data);

            onClose();

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Something went wrong"
            );

        } finally {

            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100]
                        bg-black/70 backdrop-blur-sm
                        flex items-center justify-center p-4">

            <div
                role="dialog"
                aria-modal="true"
                aria-label={playlist ? "Edit playlist" : "Create playlist"}
                className="w-full max-w-md
                           max-h-[90dvh] overflow-y-auto
                           bg-[#171717] border border-neutral-800
                           rounded-2xl p-5 sm:p-6"
            >

                <div className="flex items-center
                                justify-between mb-6">

                    <h2 className="text-xl font-bold">
                        {playlist
                            ? "Edit Playlist"
                            : "Create Playlist"}
                    </h2>

                    <button
                        onClick={onClose}
                        disabled={loading}
                        aria-label="Close modal"
                    >
                        <X size={22} />
                    </button>

                </div>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-5"
                >

                    <div>

                        <label
                            htmlFor="playlist-name"
                            className="block text-sm mb-2"
                        >
                            Playlist Name
                        </label>

                        <input
                            id="playlist-name"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            maxLength={100}
                            placeholder="Enter playlist name"
                            className="w-full bg-neutral-900
                                       border border-neutral-700
                                       rounded-xl px-4 py-3
                                       outline-none
                                       focus:border-red-500"
                            required
                        />

                    </div>

                    <div>

                        <label
                            htmlFor="playlist-description"
                            className="block text-sm mb-2"
                        >
                            Description (optional)
                        </label>

                        <textarea
                            id="playlist-description"
                            value={description}
                            onChange={e =>
                                setDescription(e.target.value)
                            }
                            maxLength={500}
                            rows={4}
                            placeholder="About this playlist..."
                            className="w-full bg-neutral-900
                                       border border-neutral-700
                                       rounded-xl p-4
                                       outline-none resize-none
                                       focus:border-red-500"
                        />

                    </div>

                    <button
                        disabled={loading}
                        className="w-full py-3
                                   bg-red-600 hover:bg-red-700
                                   rounded-xl font-semibold
                                   flex items-center justify-center
                                   gap-2 disabled:opacity-50"
                    >

                        {loading && (
                            <LoaderCircle
                                size={18}
                                className="animate-spin"
                            />
                        )}

                        {playlist
                            ? "Save Changes"
                            : "Create Playlist"}

                    </button>

                </form>

            </div>

        </div>
    );
}