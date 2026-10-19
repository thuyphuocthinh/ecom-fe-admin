export interface ComparisonPoint {
  label: string;
  /** The value of this period */
  current: number;
  /** The value of the period before it, drawn as a dashed line */
  previous: number;
}

export interface ComparisonLineChartProps {
  data: ComparisonPoint[];
  /** What a screen reader says for the chart */
  ariaLabel: string;
  /** The point the pointer is on, if any: the page shows its tooltip */
  activeIndex: number | null;
  onActiveIndexChange: (index: number | null) => void;
}

const WIDTH = 640;
const HEIGHT = 200;
const PAD_X = 40;
const PAD_Y = 24;
const INNER_W = WIDTH - PAD_X * 2;
const INNER_H = HEIGHT - PAD_Y * 2;
// The scale never drops below this, so a quiet week is not drawn as if it were a busy one
const MIN_SCALE = 1_000_000;

/**
 * Two lines over the same days (this period solid with an area under it, the period before
 * dashed). It only draws: the numbers, the legend and the tooltip belong to the page that uses it.
 */
export function ComparisonLineChart({
  data,
  ariaLabel,
  activeIndex,
  onActiveIndexChange,
}: ComparisonLineChartProps) {
  const maxValue = Math.max(...data.flatMap((d) => [d.current, d.previous]), MIN_SCALE);

  const getX = (index: number) => PAD_X + (index / (data.length - 1 || 1)) * INNER_W;
  const getY = (value: number) => HEIGHT - PAD_Y - (value / maxValue) * INNER_H;

  const linePath = (pick: (d: ComparisonPoint) => number) =>
    `M ${data.map((d, i) => `${getX(i)},${getY(pick(d))}`).join(" L ")}`;
  const currentPath = linePath((d) => d.current);
  const previousPath = linePath((d) => d.previous);
  const currentArea = `${currentPath} L ${getX(data.length - 1)},${HEIGHT - PAD_Y} L ${getX(0)},${HEIGHT - PAD_Y} Z`;

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="w-full h-56 select-none overflow-visible"
      role="img"
      aria-label={ariaLabel}
    >
      <defs>
        <linearGradient id="comparisonChartGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.25" />
          <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.0" />
        </linearGradient>
      </defs>

      {/* Horizontal grid lines */}
      {[0, 0.33, 0.66, 1].map((ratio) => {
        const y = HEIGHT - PAD_Y - ratio * INNER_H;
        return (
          <line
            key={ratio}
            x1={PAD_X}
            y1={y}
            x2={WIDTH - PAD_X}
            y2={y}
            stroke="var(--line)"
            strokeDasharray="4 4"
            strokeWidth="1"
          />
        );
      })}

      <path d={currentArea} fill="url(#comparisonChartGradient)" />

      <path
        d={previousPath}
        fill="none"
        stroke="var(--line-strong)"
        strokeWidth="2"
        strokeDasharray="4 4"
      />

      <path
        d={currentPath}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Points and day labels */}
      {data.map((d, i) => (
        <g key={i}>
          <text
            x={getX(i)}
            y={HEIGHT - 6}
            textAnchor="middle"
            className="text-[11px] fill-[var(--muted)]"
          >
            {d.label}
          </text>

          <circle
            cx={getX(i)}
            cy={getY(d.current)}
            r={activeIndex === i ? 5 : 3.5}
            fill="var(--surface)"
            stroke="var(--accent)"
            strokeWidth="2"
            className="cursor-pointer transition-all"
            data-testid={`chart-point-${i}`}
            onMouseEnter={() => onActiveIndexChange(i)}
            onMouseLeave={() => onActiveIndexChange(null)}
          />
        </g>
      ))}
    </svg>
  );
}
