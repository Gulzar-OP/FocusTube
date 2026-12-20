import { useEffect, useState } from "react";

import {
    Plus,
    ListVideo,
    LoaderCircle,
    Search
} from "lucide-react";

import toast from "react-hot-toast";

import PlaylistCard from "../components/playlist/PlaylistCard";
import PlaylistModal from "../components/playlist/PlaylistModal";

import {
    getPlaylistsAPI,
    deletePlaylistAPI
} from "../services/playlistApi";

export default function Playlist() {

    const [playlists, setPlaylists] = useState([]);

    const [loading, setLoading] = useState(true);

    const [modalOpen, setModalOpen] = useState(false);

    const [editing, setEditing] = useState(null);

    const [search, setSearch] = useState("");

    const [error, setError] = useState("");

    const [refresh, setRefresh] = useState(0);

    const [deleting, setDeleting] = useState(false);

    useEffect(() => {

        let active = true;

        const fetchPlaylists = async () => {

            try {

                setLoading(true);
                setError("");

                const response = await getPlaylistsAPI();

                if (active) {
                    setPlaylists(response.data);
                }

            } catch (error) {

                if (active) {
                    setError(
                        error.response?.data?.message ||
                        "Unable to fetch playlists"
                    );
                }

            } finally {

                if (active) setLoading(false);
            }
        };

        fetchPlaylists();

        return () => {
            active = false;
        };

    }, [refresh]);


    const handleDelete = async (id) => {

        if (deleting) return;

        if (!window.confirm("Delete this playlist?")) return;

        try {

            setDeleting(true);

            await deletePlaylistAPI(id);

            setPlaylists(prev =>
                prev.filter(item => item._id !== id)
            );

            toast.success("Playlist deleted");

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Unable to delete playlist"
            );

        } finally {

            setDeleting(false);
        }
    };


    const filteredPlaylists = playlists.filter(item =>
        item.name.toLowerCase().includes(
            search.trim().toLowerCase()
        )
    );


    return (
        <div className="w-full min-w-0 max-w-7xl
                        mx-auto p-4 md:p-8">

            <div className="flex flex-wrap
                            items-center justify-between
                            gap-4 mb-8">

                <div>

                    <h1 className="text-2xl md:text-3xl
                                   font-bold">

                        My Playlists

                    </h1>

                    <p className="text-neutral-400
                                  text-sm mt-2">

                        Organize your learning journey.

                    </p>

                </div>

                <button
                    onClick={() => {
                        setEditing(null);
                        setModalOpen(true);
                    }}
                    className="flex items-center gap-2
                               bg-red-600 hover:bg-red-700
                               px-4 py-3 rounded-xl
                               text-sm font-semibold"
                >

                    <Plus size={19} />

                    New Playlist

                </button>

            </div>

            <div className="flex items-center gap-3
                            bg-neutral-900 border
                            border-neutral-800 rounded-xl
                            px-4 mb-6">

                <Search
                    size={19}
                    className="text-neutral-400 shrink-0"
                />

                <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search playlists..."
                    className="w-full min-w-0 bg-transparent
                               outline-none py-3.5 text-sm"
                />

            </div>

            {loading ? (

                <div className="py-24 flex justify-center">

                    <LoaderCircle
                        size={35}
                        className="animate-spin text-red-500"
                    />

                </div>

            ) : error ? (

                <div className="text-center py-16">

                    <p className="text-red-400">{error}</p>

                    <button
                        onClick={() => setRefresh(p => p + 1)}
                        className="mt-4 underline text-sm"
                    >
                        Try Again
                    </button>

                </div>

            ) : filteredPlaylists.length === 0 ? (

                <div className="min-h-[350px]
                                flex flex-col items-center
                                justify-center gap-4 text-center">

                    <ListVideo
                        size={65}
                        className="text-neutral-600"
                    />

                    <h2 className="text-xl font-semibold">

                        {search
                            ? "No matching playlists"
                            : "No playlists yet"}

                    </h2>

                    <p className="text-neutral-400 text-sm">

                        {search
                            ? "Try another search."
                            : "Create your first playlist."}

                    </p>

                </div>

            ) : (

                <div className="grid grid-cols-1
                                sm:grid-cols-2
                                xl:grid-cols-3
                                2xl:grid-cols-4 gap-4">

                    {filteredPlaylists.map(item => (

                        <PlaylistCard
                            key={item._id}
                            playlist={item}
                            onDelete={handleDelete}
                            onEdit={playlist => {
                                setEditing(playlist);
                                setModalOpen(true);
                            }}
                        />

                    ))}

                </div>

            )}

            {modalOpen && (

                <PlaylistModal
                    playlist={editing}
                    onClose={() => setModalOpen(false)}
                    onSuccess={() => setRefresh(p => p + 1)}
                />

            )}

        </div>
    );
}