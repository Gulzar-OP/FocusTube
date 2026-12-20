import { useState } from "react";

import {
    X,
    ListVideo,
    LoaderCircle,
    Save
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import toast from "react-hot-toast";

import {
    importYouTubePlaylistAPI
} from "../../services/playlistApi";


export default function SaveYouTubePlaylistModal({
    playlistId,
    videos,
    onClose
}) {

    const navigate = useNavigate();

    const [name, setName] = useState("");

    const [loading, setLoading] = useState(false);


    const handleSave = async (e) => {

        e.preventDefault();

        if (!name.trim()) {
            return toast.error(
                "Enter playlist name"
            );
        }

        if (!videos.length) {
            return toast.error(
                "No videos found"
            );
        }

        try {

            setLoading(true);

            const response =
                await importYouTubePlaylistAPI({

                    name: name.trim(),

                    playlistId,

                    videoIds: videos

                });

            toast.success(
                response.message ||
                "Playlist saved successfully"
            );

            onClose();

            navigate(
                `/playlists/${response.data._id}`
            );

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Unable to save playlist"
            );

        } finally {

            setLoading(false);
        }
    };


    return (

        <div className="fixed inset-0 z-[100]
                        bg-black/70 backdrop-blur-sm
                        flex items-center justify-center
                        p-4">

            <div className="w-full max-w-md
                            bg-neutral-900
                            border border-neutral-800
                            rounded-2xl p-5 sm:p-6">

                {/* Header */}

                <div className="flex items-center
                                justify-between gap-3 mb-6">

                    <div className="flex items-center gap-3">

                        <div className="w-11 h-11
                                        bg-red-500/10
                                        rounded-xl
                                        flex items-center
                                        justify-center">

                            <ListVideo
                                size={23}
                                className="text-red-500"
                            />

                        </div>

                        <div>

                            <h2 className="text-lg font-semibold">

                                Save Playlist

                            </h2>

                            <p className="text-xs
                                          text-neutral-400 mt-1">

                                Import into FocusTube

                            </p>

                        </div>

                    </div>

                    <button
                        onClick={onClose}
                        disabled={loading}
                        className="text-neutral-400
                                   hover:text-white"
                    >
                        <X size={22} />
                    </button>

                </div>


                {/* Playlist Preview */}

                <div className="flex items-center
                                gap-4 p-3 mb-5
                                bg-neutral-950
                                rounded-xl">

                    {videos[0] && (

                        <img
                            src={`https://i.ytimg.com/vi/${videos[0]}/hqdefault.jpg`}
                            alt="Playlist thumbnail"
                            className="w-28 aspect-video
                                       rounded-lg object-cover"
                        />

                    )}

                    <div>

                        <p className="font-semibold">

                            YouTube Playlist

                        </p>

                        <p className="text-sm
                                      text-neutral-400 mt-1">

                            {videos.length} videos

                        </p>

                    </div>

                </div>


                {/* Form */}

                <form onSubmit={handleSave}>

                    <label className="block text-sm
                                      font-medium mb-2">

                        Playlist Name

                    </label>

                    <input
                        type="text"
                        value={name}
                        onChange={e =>
                            setName(e.target.value)
                        }
                        placeholder="Enter playlist name"
                        maxLength={100}
                        required
                        disabled={loading}
                        className="w-full px-4 py-3
                                   rounded-xl bg-neutral-950
                                   border border-neutral-700
                                   focus:border-red-500
                                   outline-none text-sm"
                    />

                    <button
                        type="submit"
                        disabled={loading || !name.trim()}
                        className="w-full mt-5
                                   bg-red-600 hover:bg-red-700
                                   rounded-xl py-3
                                   flex items-center
                                   justify-center gap-2
                                   font-semibold
                                   disabled:opacity-50"
                    >

                        {loading ? (

                            <LoaderCircle
                                size={20}
                                className="animate-spin"
                            />

                        ) : (

                            <Save size={19} />

                        )}

                        {loading

                            ? "Saving..."

                            : `Save ${videos.length} Videos`

                        }

                    </button>

                </form>

            </div>

        </div>
    );
}