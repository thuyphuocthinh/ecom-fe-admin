import { useState } from "react";
import type { ChartDataPoint } from "../services/dashboard.service";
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

  // Calculate scales
  const allValues = data.flatMap((d) => [d.current, d.previous]);
  const maxVal = Math.max(...allValues, 1000000);
  const minVal = 0;

  const width = 640;
  const height = 200;
  const padX = 40;
  const padY = 24;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const getX = (idx: number) => padX + (idx / (data.length - 1 || 1)) * innerW;
  const getY = (val: number) => height - padY - ((val - minVal) / (maxVal - minVal)) * innerH;

  // Build SVG path strings
  const currentPoints = data.map((d, i) => `${getX(i)},${getY(d.current)}`);
  const currentPath = `M ${currentPoints.join(" L ")}`;
  const currentArea = `${currentPath} L ${getX(data.length - 1)},${height - padY} L ${getX(0)},${height - padY} Z`;

  const prevPoints = data.map((d, i) => `${getX(i)},${getY(d.previous)}`);
  const prevPath = `M ${prevPoints.join(" L ")}`;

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

      {/* SVG Canvas Container */}
      <div className="relative w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-56 select-none overflow-visible"
          role="img"
          aria-label="Biểu đồ doanh thu so sánh theo ngày"
        >
          <defs>
            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.25" />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid lines */}
          {[0, 0.33, 0.66, 1].map((ratio, i) => {
            const y = height - padY - ratio * innerH;
            return (
              <line
                key={i}
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="var(--line)"
                strokeDasharray="4 4"
                strokeWidth="1"
              />
            );
          })}

          {/* Current Period Area Gradient */}
          <path d={currentArea} fill="url(#chartGradient)" />

          {/* Previous Period Line (Dashed) */}
          <path
            d={prevPath}
            fill="none"
            stroke="var(--line-strong)"
            strokeWidth="2"
            strokeDasharray="4 4"
          />

          {/* Current Period Line (Solid) */}
          <path
            d={currentPath}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Interactive points & X-axis labels */}
          {data.map((d, i) => {
            const cx = getX(i);
            const cy = getY(d.current);
            const isHovered = hoveredIdx === i;

            return (
              <g key={i}>
                {/* X label */}
                <text
                  x={cx}
                  y={height - 6}
                  textAnchor="middle"
                  className="text-[11px] fill-[var(--muted)]"
                >
                  {d.label}
                </text>

                {/* Point */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isHovered ? 5 : 3.5}
                  fill="var(--surface)"
                  stroke="var(--accent)"
                  strokeWidth="2"
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredIdx(i)}
                  onMouseLeave={() => setHoveredIdx(null)}
                />
              </g>
            );
          })}
        </svg>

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
