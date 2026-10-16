import { useMemo } from "react";
import { cx } from "@/utils/cx";

export interface PaginationProps {
  /** Current page index (1-based) */
  page: number;
  /** Number of items per page */
  limit: number;
  /** Total number of items across all pages */
  total: number;
  /** Callback fired when page changes */
  onPageChange: (newPage: number) => void;
  /** Optional callback fired when page size changes */
  onLimitChange?: (newLimit: number) => void;
  /** Available page size options */
  pageSizeOptions?: number[];
  /** Optional container class name */
  className?: string;
}

export function Pagination({
  page,
  limit,
  total,
  onPageChange,
  onLimitChange,
  pageSizeOptions = [10, 20, 50, 100],
  className = "",
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / Math.max(1, limit)));
  const currentPage = Math.min(Math.max(1, page), totalPages);

  const startItem = total === 0 ? 0 : (currentPage - 1) * limit + 1;
  const endItem = Math.min(currentPage * limit, total);

  // Generate pagination page numbers with smart ellipsis (...)
  const pageNumbers = useMemo(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const pages: (number | "ellipsis")[] = [];

    if (currentPage <= 4) {
      for (let i = 1; i <= 5; i++) pages.push(i);
      pages.push("ellipsis");
      pages.push(totalPages);
    } else if (currentPage >= totalPages - 3) {
      pages.push(1);
      pages.push("ellipsis");
      for (let i = totalPages - 4; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      pages.push("ellipsis");
      pages.push(currentPage - 1);
      pages.push(currentPage);
      pages.push(currentPage + 1);
      pages.push("ellipsis");
      pages.push(totalPages);
    }

    return pages;
  }, [totalPages, currentPage]);

  const canPrev = currentPage > 1;
  const canNext = currentPage < totalPages;

  return (
    <div
      className={cx(
        "flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-[var(--line)] bg-[var(--surface)] text-xs text-[var(--muted)] select-none",
        className
      )}
      aria-label="Thanh phân trang"
    >
      {/* Left info & Page size selector */}
      <div className="flex items-center gap-3">
        <span>
          {total === 0 ? (
            "Không có bản ghi nào"
          ) : (
            <>
              Hiển thị{" "}
              <strong className="font-semibold text-[var(--fg)] tabular-nums">
                {startItem} – {endItem}
              </strong>{" "}
              trong tổng số{" "}
              <strong className="font-semibold text-[var(--fg)] tabular-nums">
                {total}
              </strong>{" "}
              bản ghi
            </>
          )}
        </span>

        {onLimitChange && (
          <div className="flex items-center gap-1.5 ml-1">
            <select
              value={limit}
              onChange={(e) => onLimitChange(Number(e.target.value))}
              aria-label="Số bản ghi trên mỗi trang"
              className="h-7 px-2 rounded-md border border-[var(--line)] bg-[var(--surface)] text-[var(--fg)] text-xs font-medium cursor-pointer focus:outline-none focus:ring-1 focus:ring-[var(--accent)]"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt} / trang
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Right navigation buttons */}
      <div className="flex items-center gap-1">
        {/* Previous page button */}
        <button
          type="button"
          disabled={!canPrev}
          onClick={() => onPageChange(currentPage - 1)}
          aria-label="Trang trước"
          className="inline-flex items-center justify-center h-7 px-2 rounded-md border border-[var(--line)] bg-[var(--surface)] text-[var(--fg)] font-medium hover:bg-[var(--subtle)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <span className="sr-only">Trang trước</span>
          <span className="text-xs">Trước</span>
        </button>

        {/* Page numbers */}
        <div className="flex items-center gap-1">
          {pageNumbers.map((p, idx) => {
            if (p === "ellipsis") {
              return (
                <span
                  key={`ellipsis-${idx}`}
                  className="w-7 h-7 flex items-center justify-center text-[var(--muted)]"
                  aria-hidden="true"
                >
                  …
                </span>
              );
            }

            const isActive = p === currentPage;
            return (
              <button
                key={p}
                type="button"
                onClick={() => onPageChange(p)}
                aria-current={isActive ? "page" : undefined}
                className={cx(
                  "w-7 h-7 rounded-md text-xs font-medium transition-colors cursor-pointer flex items-center justify-center",
                  isActive
                    ? "bg-[var(--accent)] text-white font-semibold"
                    : "border border-[var(--line)] text-[var(--fg)] hover:bg-[var(--subtle)]"
                )}
              >
                {p}
              </button>
            );
          })}
        </div>

        {/* Next page button */}
        <button
          type="button"
          disabled={!canNext}
          onClick={() => onPageChange(currentPage + 1)}
          aria-label="Trang sau"
          className="inline-flex items-center justify-center h-7 px-2 rounded-md border border-[var(--line)] bg-[var(--surface)] text-[var(--fg)] font-medium hover:bg-[var(--subtle)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <span className="sr-only">Trang sau</span>
          <span className="text-xs">Sau</span>
        </button>
      </div>
    </div>
  );
}
