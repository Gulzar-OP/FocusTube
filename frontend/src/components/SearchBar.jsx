import { useState } from "react";
import { Link, Play, LoaderCircle } from "lucide-react";

export default function SearchBar({ onSearch, loading }) {

    const [url, setUrl] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!url.trim()) return;

        onSearch(url.trim());
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="flex flex-col sm:flex-row gap-3"
        >

            <div className="flex items-center gap-3
                            bg-neutral-900 border
                            border-neutral-800 rounded-xl
                            px-4 flex-1 min-w-0">

                <Link
                    size={20}
                    className="text-neutral-400 shrink-0"
                />

                <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="Paste YouTube video URL..."
                    className="w-full min-w-0 py-4
                               bg-transparent outline-none
                               text-sm"
                    required
                />

            </div>

            <button
                type="submit"
                disabled={loading}
                className="bg-red-600 hover:bg-red-700
                           rounded-xl px-6 py-4 font-medium
                           flex items-center justify-center
                           gap-2 disabled:opacity-50
                           transition-colors"
            >

                {loading ? (
                    <LoaderCircle
                        size={20}
                        className="animate-spin"
                    />
                ) : (
                    <Play size={20} />
                )}

                {loading ? "Loading..." : "Watch Video"}

            </button>

        </form>
    );
}