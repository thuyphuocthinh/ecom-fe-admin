import { useState } from "react";
import type { ChartDataPoint } from "../services/dashboard.service";
import { ComparisonLineChart } from "@/components/ui/ComparisonLineChart";
import { formatCurrency } from "@/utils/format";

export interface RevenueChartProps {
  data: ChartDataPoint[];
}

export function RevenueChart({ data }: RevenueChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (!data || data.length === 0) {
    return (
      <div className="h-60 flex items-center justify-center text-xs text-[var(--muted)]">
        Không có dữ liệu biểu đồ
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--fg)] p-4 space-y-4">
      {/* Header & Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-[var(--fg)]">Doanh thu theo ngày</h2>
          <p className="text-xs text-[var(--muted)]">So sánh với cùng kỳ trước đó</p>
        </div>

        <div className="flex items-center gap-4 text-xs text-[var(--muted)]">
          <span className="flex items-center gap-1.5 font-medium">
            <span className="w-3.5 h-1 rounded bg-[var(--accent)]" />
            <span>Kỳ này</span>
          </span>
          <span className="flex items-center gap-1.5 font-medium">
            <span className="w-3.5 h-0 border-t-2 border-dashed border-[var(--line-strong)]" />
            <span>Kỳ trước</span>
          </span>
        </div>
      </div>

      {/* Chart and its hover tooltip */}
      <div className="relative w-full overflow-hidden">
        <ComparisonLineChart
          data={data}
          ariaLabel="Biểu đồ doanh thu so sánh theo ngày"
          activeIndex={hoveredIdx}
          onActiveIndexChange={setHoveredIdx}
        />

        {/* Hover Tooltip */}
        {hoveredIdx !== null && data[hoveredIdx] && (
          <div
            className="absolute top-2 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] shadow-md text-xs pointer-events-none transition-all flex items-center gap-3 z-10"
          >
            <span className="font-semibold">{data[hoveredIdx].label}:</span>
            <span className="text-[var(--accent-text)] font-bold">
              Kỳ này: {formatCurrency(data[hoveredIdx].current)}
            </span>
            <span className="text-[var(--muted)]">
              Kỳ trước: {formatCurrency(data[hoveredIdx].previous)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
