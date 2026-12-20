import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

export default function Pagination({
  page,
  totalPages,
  total,
  limit = 12,
  onPageChange,
}) {
  if (totalPages <= 1) return null;

  const firstPage = Math.max(
    1,
    Math.min(page - 2, totalPages - 4)
  );

  const pages = Array.from(
    { length: Math.min(5, totalPages) },
    (_, index) => firstPage + index
  );

  const changePage = (newPage) => {
    if (
      newPage < 1 ||
      newPage > totalPages ||
      newPage === page
    ) return;

    onPageChange(newPage);
  };

  const buttonClass = `
    flex items-center justify-center
    w-9 h-9 rounded-lg
    bg-neutral-900
    border border-neutral-800
    hover:bg-neutral-800
    disabled:opacity-30
    disabled:cursor-not-allowed
    transition-colors
  `;

  return (
    <div
      className="flex flex-col sm:flex-row
                 items-center justify-between
                 gap-4 mt-8 pt-6
                 border-t border-neutral-800"
    >
      {/* Record Count */}

      <p className="text-xs sm:text-sm text-neutral-400">
        Showing{" "}

        <span className="text-white font-medium">
          {(page - 1) * limit + 1}
          {" – "}
          {Math.min(page * limit, total)}
        </span>

        {" "}of {total} videos
      </p>

      {/* Pagination Buttons */}

      <div
        className="flex flex-wrap items-center
                   justify-center gap-1.5"
      >
        {/* First Page */}

        <button
          type="button"
          disabled={page === 1}
          onClick={() => changePage(1)}
          className={`${buttonClass} hidden sm:flex`}
          aria-label="First page"
        >
          <ChevronsLeft size={18} />
        </button>

        {/* Previous Page */}

        <button
          type="button"
          disabled={page === 1}
          onClick={() => changePage(page - 1)}
          className={buttonClass}
          aria-label="Previous page"
        >
          <ChevronLeft size={18} />
        </button>

        {/* Page Numbers */}

        {pages.map((number) => (
          <button
            type="button"
            key={number}
            onClick={() => changePage(number)}
            aria-current={
              page === number ? "page" : undefined
            }
            className={`w-9 h-9 rounded-lg
                        text-sm font-medium
                        transition-colors
              ${
                page === number
                  ? "bg-red-600 text-white"
                  : "bg-neutral-900 border border-neutral-800 text-neutral-400 hover:bg-neutral-800"
              }`}
          >
            {number}
          </button>
        ))}

        {/* Next Page */}

        <button
          type="button"
          disabled={page === totalPages}
          onClick={() => changePage(page + 1)}
          className={buttonClass}
          aria-label="Next page"
        >
          <ChevronRight size={18} />
        </button>

        {/* Last Page */}

        <button
          type="button"
          disabled={page === totalPages}
          onClick={() => changePage(totalPages)}
          className={`${buttonClass} hidden sm:flex`}
          aria-label="Last page"
        >
          <ChevronsRight size={18} />
        </button>
      </div>
    </div>
  );
}