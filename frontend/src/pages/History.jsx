import { useEffect, useState } from "react";
import Pagination from "../components/Pagination";
import {
  History as HistoryIcon,
  Search,
  Trash2,
  LoaderCircle,


  LayoutGrid,
  List,
  PlayCircle,
  CheckCircle2,
  Clock3,
  RefreshCw,
  AlertCircle,
  X,
} from "lucide-react";

import toast from "react-hot-toast";

import HistoryCard from "../components/HistoryCard";

import {
  getHistoryAPI,
  deleteHistoryAPI,
  clearHistoryAPI,
} from "../services/historyApi";

const PAGE_SIZE = 12;

export default function History() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [refresh, setRefresh] = useState(0);
  const [error, setError] = useState("");
  const [mutating, setMutating] = useState(false);

  const [view, setView] = useState("grid");

  // ==========================================
  // SEARCH DEBOUNCE
  // ==========================================

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  // ==========================================
  // FETCH HISTORY
  // ==========================================

  useEffect(() => {
    let active = true;

    const fetchHistory = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getHistoryAPI({
          page,
          limit: PAGE_SIZE,
          search: debouncedSearch,
        });

        if (!active) return;

        const { history: items, pagination } = response.data;

        const maxPage = Math.max(1, Number(pagination.totalPages) || 1);

        if (page > maxPage) {
          setPage(maxPage);
          return;
        }

        setHistory(items || []);
        setTotal(pagination.total);
        setTotalPages(maxPage);
      } catch (error) {
        if (!active) return;

        console.error("History loading failed:", error);

        setError(
          error.response?.data?.message || "Unable to fetch watch history.",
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

  // ==========================================
  // DELETE SINGLE HISTORY
  // ==========================================

  const handleDelete = async (id) => {
    if (mutating) return;

    try {
      setMutating(true);

      await deleteHistoryAPI(id);

      toast.success("Removed from history");

      setRefresh((prev) => prev + 1);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to delete history");
    } finally {
      setMutating(false);
    }
  };

  // ==========================================
  // CLEAR ALL HISTORY
  // ==========================================

  const handleClear = async () => {
    if (mutating) return;

    const confirmed = window.confirm(
      "Clear your entire watch history? Saved playback progress and linked course completion records may also be lost.",
    );

    if (!confirmed) return;

    try {
      setMutating(true);

      await clearHistoryAPI();

      setHistory([]);
      setSearch("");
      setDebouncedSearch("");
      setPage(1);
      setTotal(0);
      setTotalPages(1);

      setRefresh((prev) => prev + 1);

      toast.success("Watch history cleared");
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to clear history");
    } finally {
      setMutating(false);
    }
  };

  // ==========================================
  // PAGE STATISTICS
  // ==========================================

  const completedCount = history.filter((item) => item.isCompleted).length;

  const inProgressCount = history.filter(
    (item) => !item.isCompleted && Number(item.progress) > 0,
  ).length;

  // ==========================================
  // JSX
  // ==========================================

  return (
    <div
      className="w-full min-w-0 max-w-7xl
                        mx-auto px-4 py-6
                        sm:px-6 lg:px-8"
    >
      {/* PAGE HEADER */}

      <div
        className="flex items-center
                            gap-4 mb-8"
      >
        <div
          className="w-14 h-14
                                sm:w-16 sm:h-16
                                rounded-2xl
                                bg-red-500/10
                                border border-red-500/20
                                flex items-center
                                justify-center shrink-0"
        >
          <HistoryIcon size={30} className="text-red-500" />
        </div>

        <div className="min-w-0">
          <h1
            className="text-2xl sm:text-3xl
                                   lg:text-4xl font-bold
                                   tracking-tight"
          >
            Watch History
          </h1>

          <p
            className="text-neutral-400
                                  text-sm mt-2"
          >
            Pick up where you left off.
          </p>
        </div>
      </div>

      {/* STATISTICS */}

      <div
        className="grid grid-cols-1
                            sm:grid-cols-3
                            gap-3 sm:gap-4 mb-8"
      >
        <StatCard
          icon={PlayCircle}
          label="Videos found"
          value={loading || error ? "—" : total}
          color="red"
        />

        <StatCard
          icon={CheckCircle2}
          label="Completed"
          value={loading || error ? "—" : completedCount}
          description="On this page"
          color="green"
        />

        <StatCard
          icon={Clock3}
          label="In progress"
          value={loading || error ? "—" : inProgressCount}
          description="On this page"
          color="blue"
        />
      </div>

      {/* SEARCH AND ACTIONS */}

      <div
        className="flex flex-col
                            sm:flex-row gap-3 mb-7"
      >
        <div
          className="flex items-center
                                gap-3 flex-1 min-w-0
                                bg-neutral-900
                                border border-neutral-800
                                focus-within:border-red-500/60
                                rounded-xl px-4
                                transition-colors"
        >
          <Search size={20} className="text-neutral-500 shrink-0" />

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search your history..."
            aria-label="Search watch history"
            className="w-full min-w-0
                                   bg-transparent
                                   outline-none py-3.5
                                   text-sm
                                   placeholder:text-neutral-500"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="text-neutral-500
                                       hover:text-white
                                       shrink-0"
            >
              <X size={17} />
            </button>
          )}
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setRefresh((prev) => prev + 1)}
            disabled={loading || mutating}
            aria-label="Refresh history"
            title="Refresh history"
            className="p-3.5 rounded-xl
                                   bg-neutral-900
                                   border border-neutral-800
                                   hover:bg-neutral-800
                                   text-neutral-400
                                   hover:text-white
                                   disabled:opacity-40
                                   transition-colors"
          >
            <RefreshCw size={19} className={loading ? "animate-spin" : ""} />
          </button>

          <button
            type="button"
            onClick={handleClear}
            disabled={mutating || loading}
            className="flex flex-1
                                   items-center justify-center
                                   gap-2 px-5 py-3.5
                                   rounded-xl
                                   bg-red-500/10
                                   border border-red-500/20
                                   text-red-400
                                   hover:bg-red-500/20
                                   text-sm font-medium
                                   disabled:opacity-40
                                   transition-colors"
          >
            {mutating ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <Trash2 size={18} />
            )}
            Clear All
          </button>
        </div>
      </div>

      {/* SECTION HEADER AND VIEW TOGGLE */}

      <div
        className="flex items-center
                            justify-between gap-3 mb-5"
      >
        <div className="min-w-0">
          <h2
            className="text-lg
                                   font-semibold"
          >
            {debouncedSearch ? "Search results" : "Recently watched"}
          </h2>

          {!loading && !error && (
            <p
              className="text-xs
                                      text-neutral-500 mt-1"
            >
              {total} videos found
            </p>
          )}
        </div>

        <div
          className="flex items-center
                                gap-1 p-1
                                rounded-xl
                                bg-neutral-900
                                border border-neutral-800
                                shrink-0"
        >
          <button
            type="button"
            onClick={() => setView("grid")}
            title="Grid view"
            aria-label="Grid view"
            aria-pressed={view === "grid"}
            className={`p-2.5 rounded-lg
                                    transition-colors
                                    ${
                                      view === "grid"
                                        ? "bg-neutral-800 text-red-500"
                                        : "text-neutral-500 hover:text-white"
                                    }`}
          >
            <LayoutGrid size={19} />
          </button>

          <button
            type="button"
            onClick={() => setView("list")}
            title="List view"
            aria-label="List view"
            aria-pressed={view === "list"}
            className={`p-2.5 rounded-lg
                                    transition-colors
                                    ${
                                      view === "list"
                                        ? "bg-neutral-800 text-red-500"
                                        : "text-neutral-500 hover:text-white"
                                    }`}
          >
            <List size={20} />
          </button>
        </div>
      </div>

      {/* LOADING STATE */}

      {loading ? (
        <div
          className={
            view === "grid"
              ? "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4"
              : "space-y-3"
          }
        >
          {Array.from({ length: 6 }).map((_, index) => (
            <HistorySkeleton key={index} view={view} />
          ))}
        </div>
      ) : /* ERROR STATE */

      error ? (
        <div
          className="min-h-[350px]
                                flex flex-col
                                items-center
                                justify-center
                                text-center gap-4 p-6
                                bg-neutral-900/50
                                border border-neutral-800
                                rounded-2xl"
        >
          <div
            className="w-20 h-20
                                    rounded-full
                                    bg-red-500/10
                                    flex items-center
                                    justify-center"
          >
            <AlertCircle size={38} className="text-red-500" />
          </div>

          <h3 className="text-xl font-semibold">Something went wrong</h3>

          <p
            className="text-sm text-neutral-400
                                  max-w-sm"
          >
            {error}
          </p>

          <button
            onClick={() => setRefresh((prev) => prev + 1)}
            className="flex items-center
                                   gap-2 px-5 py-3
                                   rounded-xl bg-red-600
                                   hover:bg-red-700
                                   text-sm font-medium"
          >
            <RefreshCw size={17} />
            Try Again
          </button>
        </div>
      ) : /* EMPTY STATE */

      history.length === 0 ? (
        <div
          className="min-h-[350px]
                                flex flex-col
                                items-center justify-center
                                text-center gap-4 p-6
                                rounded-2xl
                                bg-neutral-900/40
                                border border-dashed
                                border-neutral-800"
        >
          <div
            className="w-24 h-24
                                    rounded-full
                                    bg-neutral-800/60
                                    flex items-center
                                    justify-center"
          >
            {debouncedSearch ? (
              <Search size={42} className="text-neutral-500" />
            ) : (
              <HistoryIcon size={45} className="text-neutral-500" />
            )}
          </div>

          <h2 className="text-xl font-semibold">
            {debouncedSearch ? "No matching videos" : "Your history is empty"}
          </h2>

          <p
            className="text-neutral-400
                                  text-sm max-w-sm"
          >
            {debouncedSearch
              ? "Try searching with a different keyword."
              : "Start watching videos and your watch history will appear here."}
          </p>

          {debouncedSearch && (
            <button
              onClick={() => setSearch("")}
              className="px-5 py-2.5
                                       rounded-lg
                                       bg-neutral-800
                                       hover:bg-neutral-700
                                       text-sm"
            >
              Clear Search
            </button>
          )}
        </div>
      ) : (
        /* HISTORY CARDS */

        <div
          className={
            view === "grid"
              ? "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-5"
              : "space-y-3"
          }
        >
          {history.map((item) => (
            <HistoryCard
              key={item._id}
              item={item}
              onDelete={handleDelete}
              view={view}
              disabled={mutating}
            />
          ))}
        </div>
      )}

      {/* PAGINATION */}

{!loading && !error && (

    <Pagination
        page={page}
        totalPages={totalPages}
        total={total}
        limit={PAGE_SIZE}
        onPageChange={setPage}
    />

)}
    </div>
  );
}

// ==========================================
// STATISTICS CARD
// ==========================================

function StatCard({ icon: Icon, label, value, description, color }) {
  const colors = {
    red: "bg-red-500/10 text-red-500",

    green: "bg-green-500/10 text-green-500",

    blue: "bg-blue-500/10 text-blue-500",
  };

  return (
    <div
      className="flex items-center
                        sm:items-start gap-4
                        rounded-2xl p-4 sm:p-5
                        bg-neutral-900/70
                        border border-neutral-800
                        hover:border-neutral-700
                        transition-colors"
    >
      <div
        className={`w-12 h-12
                             rounded-xl
                             flex items-center
                             justify-center
                             shrink-0
                             ${colors[color]}`}
      >
        <Icon size={24} />
      </div>

      <div className="min-w-0">
        <p
          className="text-xs sm:text-sm
                              text-neutral-400"
        >
          {label}
        </p>

        <h3
          className="text-2xl sm:text-3xl
                               font-bold mt-1
                               tabular-nums"
        >
          {value}
        </h3>

        {description && (
          <p
            className="text-[11px]
                                  text-neutral-500 mt-1"
          >
            {description}
          </p>
        )}
      </div>
    </div>
  );
}

// ==========================================
// LOADING SKELETON
// ==========================================

function HistorySkeleton({ view }) {
  return (
    <div
      className={`animate-pulse
                         rounded-2xl
                         border border-neutral-800
                         bg-neutral-900
                         overflow-hidden
                         ${
                           view === "list" ? "flex items-center gap-4 p-3" : ""
                         }`}
    >
      <div
        className={`bg-neutral-800
                             aspect-video shrink-0
                             ${
                               view === "list"
                                 ? "w-28 sm:w-44 rounded-lg"
                                 : "w-full"
                             }`}
      />

      <div
        className="flex-1 min-w-0
                            space-y-3 p-4"
      >
        <div
          className="h-4 w-4/5
                                rounded bg-neutral-800"
        />

        <div
          className="h-3 w-2/5
                                rounded bg-neutral-800"
        />

        <div
          className="h-3 w-3/5
                                rounded bg-neutral-800"
        />
      </div>
    </div>
  );
}
