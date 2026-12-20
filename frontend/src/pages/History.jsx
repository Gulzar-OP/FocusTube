import { useEffect, useState } from "react";

import {
    History as HistoryIcon,
    Search,
    Trash2,
    LoaderCircle,
    ChevronLeft,
    ChevronRight
} from "lucide-react";

import toast from "react-hot-toast";

import HistoryCard from "../components/HistoryCard";

import {
    getHistoryAPI,
    deleteHistoryAPI,
    clearHistoryAPI
} from "../services/historyApi";

export default function History() {

    const [history, setHistory] = useState([]);

    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");

    const [debouncedSearch, setDebouncedSearch] =
        useState("");

    const [page, setPage] = useState(1);

    const [totalPages, setTotalPages] = useState(1);

    const [total, setTotal] = useState(0);

    const [refresh, setRefresh] = useState(0);

    const [error, setError] = useState("");

    const [mutating, setMutating] = useState(false);


    // SEARCH DEBOUNCE

    useEffect(() => {

        const timer = setTimeout(() => {

            setDebouncedSearch(search);

            setPage(1);

        }, 400);

        return () => clearTimeout(timer);

    }, [search]);


    // FETCH HISTORY

    useEffect(() => {

        let active = true;

        const fetchHistory = async () => {

            try {

                setLoading(true);

                setError("");

                const response = await getHistoryAPI({
                    page,
                    limit: 12,
                    search: debouncedSearch
                });

                if (!active) return;

                const { history, pagination } =
                    response.data;

                const maxPage = Math.max(
                    1,
                    pagination.totalPages
                );

                if (page > maxPage) {
                    setPage(maxPage);
                    return;
                }

                setHistory(history);

                setTotal(pagination.total);

                setTotalPages(maxPage);

            } catch (error) {

                if (!active) return;

                setError(
                    error.response?.data?.message ||
                    "Unable to fetch history"
                );

            } finally {

                if (active) setLoading(false);

            }
        };

        fetchHistory();

        return () => {
            active = false;
        };

    }, [page, debouncedSearch, refresh]);


    // DELETE SINGLE HISTORY

    const handleDelete = async (id) => {

        if (mutating) return;

        try {

            setMutating(true);

            await deleteHistoryAPI(id);

            toast.success("Removed from history");

            setRefresh(prev => prev + 1);

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Unable to delete history"
            );

        } finally {

            setMutating(false);

        }
    };


    // CLEAR ALL HISTORY

    const handleClear = async () => {

        if (mutating) return;

        const confirmed = window.confirm(
            "Are you sure you want to clear your entire watch history?"
        );

        if (!confirmed) return;

        try {

            setMutating(true);

            await clearHistoryAPI();

            setHistory([]);

            setSearch("");

            setDebouncedSearch("");

            setPage(1);

            setRefresh(prev => prev + 1);

            toast.success("Watch history cleared");

        } catch (error) {

            toast.error(
                error.response?.data?.message ||
                "Unable to clear history"
            );

        } finally {

            setMutating(false);

        }
    };


    return (
        <div className="w-full min-w-0
                        max-w-6xl mx-auto
                        p-4 md:p-8">

            {/* Heading */}

            <div className="mb-6">

                <h1 className="text-2xl md:text-3xl
                               font-bold">

                    Watch History

                </h1>

                <p className="text-neutral-400
                              text-sm mt-2">

                    Find and revisit your recently watched videos.

                </p>

            </div>

            {/* Search and Clear */}

            <div className="flex flex-col
                            sm:flex-row gap-3 mb-6">

                <div className="flex items-center
                                gap-3 flex-1 min-w-0
                                bg-neutral-900
                                border border-neutral-800
                                rounded-xl px-4">

                    <Search
                        size={19}
                        className="text-neutral-400 shrink-0"
                    />

                    <input
                        value={search}
                        onChange={(e) =>
                            setSearch(e.target.value)
                        }
                        placeholder="Search history..."
                        className="w-full min-w-0
                                   bg-transparent outline-none
                                   py-3.5 text-sm"
                    />

                </div>

                <button
                    onClick={handleClear}
                    disabled={mutating || loading}
                    className="flex items-center
                               justify-center gap-2
                               px-5 py-3.5 rounded-xl
                               bg-red-500/10 text-red-500
                               hover:bg-red-500/20
                               text-sm font-medium
                               disabled:opacity-50"
                >

                    <Trash2 size={18} />

                    Clear All

                </button>

            </div>

            {/* History Count */}

            {!loading && !error && (

                <p className="text-sm
                              text-neutral-400 mb-4">

                    {total} videos found

                </p>

            )}

            {/* Loading */}

            {loading ? (

                <div className="min-h-[300px]
                                flex items-center
                                justify-center">

                    <LoaderCircle
                        size={36}
                        className="animate-spin text-red-500"
                    />

                </div>

            ) : error ? (

                <div className="text-center py-16">

                    <p className="text-red-400">
                        {error}
                    </p>

                    <button
                        onClick={() =>
                            setRefresh(prev => prev + 1)
                        }
                        className="mt-4 text-sm
                                   text-neutral-300 underline"
                    >

                        Try Again

                    </button>

                </div>

            ) : history.length === 0 ? (

                <div className="min-h-[350px]
                                flex flex-col
                                items-center justify-center
                                text-center gap-4">

                    <HistoryIcon
                        size={65}
                        className="text-neutral-600"
                    />

                    <h2 className="text-xl font-semibold">

                        {debouncedSearch
                            ? "No matching videos"
                            : "No watch history"}

                    </h2>

                    <p className="text-neutral-400 text-sm">

                        {debouncedSearch
                            ? "Try another search."
                            : "Your watched videos will appear here."}

                    </p>

                </div>

            ) : (

                <div className="space-y-3">

                    {history.map(item => (

                        <HistoryCard
                            key={item._id}
                            item={item}
                            onDelete={handleDelete}
                        />

                    ))}

                </div>

            )}

            {/* Pagination */}

            {!loading && !error && totalPages > 1 && (

                <div className="flex items-center
                                justify-center gap-4 mt-8">

                    <button
                        disabled={page <= 1}
                        onClick={() =>
                            setPage(prev => prev - 1)
                        }
                        className="p-2 rounded-lg
                                   bg-neutral-800
                                   disabled:opacity-30"
                    >

                        <ChevronLeft size={20} />

                    </button>

                    <span className="text-sm">

                        Page {page} of {totalPages}

                    </span>

                    <button
                        disabled={page >= totalPages}
                        onClick={() =>
                            setPage(prev => prev + 1)
                        }
                        className="p-2 rounded-lg
                                   bg-neutral-800
                                   disabled:opacity-30"
                    >

                        <ChevronRight size={20} />

                    </button>

                </div>

            )}

        </div>
    );
}