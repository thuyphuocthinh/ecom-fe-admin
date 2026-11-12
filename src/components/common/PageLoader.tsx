export function PageLoader() {
  return (
    <div
      data-testid="page-loader"
      className="w-full flex-1 flex flex-col space-y-4 min-h-0 animate-pulse"
      aria-label="Đang nạp dữ liệu trang..."
      role="status"
    >
      {/* Header Skeleton */}
      <div className="shrink-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-1.5">
          <div className="h-3 w-28 bg-[var(--line-strong)]/30 rounded" />
          <div className="h-6 w-56 bg-[var(--line-strong)]/50 rounded" />
          <div className="h-3.5 w-80 max-w-full bg-[var(--line-strong)]/25 rounded" />
        </div>
        <div className="h-9 w-32 bg-[var(--surface)] border border-[var(--line)] rounded-lg shrink-0" />
      </div>

      {/* Filter / Controls Bar Skeleton */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="h-9 w-64 bg-[var(--surface)] border border-[var(--line)] rounded-lg" />
          <div className="h-9 w-36 bg-[var(--surface)] border border-[var(--line)] rounded-lg" />
          <div className="h-9 w-36 bg-[var(--surface)] border border-[var(--line)] rounded-lg" />
        </div>
      </div>

      {/* Main Table / Content Skeleton - Full Height */}
      <div className="flex-1 min-h-0 bg-[var(--surface)] border border-[var(--line)] rounded-xl flex flex-col justify-between overflow-hidden shadow-xs">
        {/* Table Header Placeholder */}
        <div className="h-10 bg-[var(--subtle)] border-b border-[var(--line)] flex items-center px-4 gap-4 shrink-0">
          <div className="h-3.5 w-1/4 bg-[var(--line-strong)]/40 rounded" />
          <div className="h-3.5 w-1/6 bg-[var(--line-strong)]/30 rounded" />
          <div className="h-3.5 w-1/6 bg-[var(--line-strong)]/30 rounded" />
          <div className="h-3.5 w-1/6 bg-[var(--line-strong)]/30 rounded" />
          <div className="h-3.5 w-1/6 bg-[var(--line-strong)]/30 rounded ml-auto" />
        </div>

        {/* Table Rows Placeholder */}
        <div className="flex-1 divide-y divide-[var(--line)] overflow-hidden">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-12 px-4 flex items-center gap-4">
              <div className="h-3.5 w-1/4 bg-[var(--line)]/50 rounded" />
              <div className="h-3.5 w-1/6 bg-[var(--line)]/30 rounded" />
              <div className="h-3.5 w-1/6 bg-[var(--line)]/35 rounded" />
              <div className="h-3.5 w-1/6 bg-[var(--line)]/30 rounded" />
              <div className="h-3.5 w-1/6 bg-[var(--line)]/40 rounded ml-auto" />
            </div>
          ))}
        </div>

        {/* Pagination Footer Placeholder */}
        <div className="h-12 border-t border-[var(--line)] px-4 flex items-center justify-between bg-[var(--surface)] shrink-0">
          <div className="h-3.5 w-44 bg-[var(--line)]/40 rounded" />
          <div className="h-7 w-32 bg-[var(--line)]/30 rounded-md" />
        </div>
      </div>
    </div>
  );
}
