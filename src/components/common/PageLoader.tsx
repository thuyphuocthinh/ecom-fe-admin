export function PageLoader() {
  return (
    <div
      data-testid="page-loader"
      className="space-y-4 max-w-[1400px] mx-auto animate-pulse"
      aria-label="Đang nạp dữ liệu trang..."
      role="status"
    >
      {/* Header Skeleton */}
      <div className="space-y-2">
        <div className="h-3 w-28 bg-[var(--line-strong)]/40 rounded" />
        <div className="h-6 w-48 bg-[var(--line-strong)]/60 rounded" />
        <div className="h-3.5 w-72 bg-[var(--line-strong)]/30 rounded" />
      </div>

      {/* Stats/Controls Skeleton */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-20 bg-[var(--surface)] border border-[var(--line)] rounded-lg p-3.5 space-y-2"
          >
            <div className="h-3 w-20 bg-[var(--line-strong)]/40 rounded" />
            <div className="h-5 w-16 bg-[var(--line-strong)]/60 rounded" />
          </div>
        ))}
      </div>

      {/* Main Table/Content Skeleton */}
      <div className="bg-[var(--surface)] border border-[var(--line)] rounded-lg h-80 overflow-hidden p-4 space-y-3">
        <div className="h-8 w-60 bg-[var(--line-strong)]/30 rounded" />
        <div className="h-10 w-full bg-[var(--subtle)] rounded" />
        <div className="h-10 w-full bg-[var(--subtle)]/60 rounded" />
        <div className="h-10 w-full bg-[var(--subtle)]/40 rounded" />
        <div className="h-10 w-full bg-[var(--subtle)]/20 rounded" />
      </div>
    </div>
  );
}
