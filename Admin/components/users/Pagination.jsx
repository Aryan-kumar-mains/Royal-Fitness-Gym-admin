"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { PAGE_SIZE_OPTIONS } from "@/lib/hooks/useDataTable";
import { cn } from "@/lib/utils";

/** Up to 5 page buttons, windowed around the current page. */
function pageWindow(page, totalPages) {
  const span = Math.min(5, totalPages);
  let start = Math.max(1, page - Math.floor(span / 2));
  start = Math.min(start, totalPages - span + 1);
  return Array.from({ length: span }, (_, index) => start + index);
}

export default function Pagination({
  page,
  totalPages,
  pageSize,
  onPageChange,
  onPageSizeChange,
  totalRows,
}) {
  const firstRow = totalRows === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastRow = Math.min(page * pageSize, totalRows);

  return (
    <div className="flex flex-col gap-3 border-t border-line px-3 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3 text-xs text-ink-soft">
        <span>
          Showing {firstRow}–{lastRow} of {totalRows}
        </span>
        <label className="flex items-center gap-1.5">
          <span className="hidden sm:inline">Rows</span>
          <select
            value={pageSize}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
            aria-label="Rows per page"
            className="rounded border border-line bg-surface px-1.5 py-1 text-xs outline-none focus:border-accent"
          >
            {PAGE_SIZE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      </div>

      <nav aria-label="Pagination" className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
          className="inline-flex h-8 w-8 items-center justify-center rounded border border-line text-ink-soft disabled:opacity-40"
        >
          <ChevronLeft size={15} />
        </button>

        {pageWindow(page, totalPages).map((pageNumber) => (
          <button
            key={pageNumber}
            type="button"
            onClick={() => onPageChange(pageNumber)}
            aria-current={pageNumber === page ? "page" : undefined}
            className={cn(
              "inline-flex h-8 min-w-8 items-center justify-center rounded border px-2 text-xs",
              pageNumber === page
                ? "border-teal bg-teal font-semibold text-white"
                : "border-line text-ink-soft hover:border-accent hover:text-accent",
            )}
          >
            {pageNumber}
          </button>
        ))}

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Next page"
          className="inline-flex h-8 w-8 items-center justify-center rounded border border-line text-ink-soft disabled:opacity-40"
        >
          <ChevronRight size={15} />
        </button>
      </nav>
    </div>
  );
}
