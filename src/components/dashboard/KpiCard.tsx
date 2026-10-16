import { Icon, type IconName } from "@/components/common/Icon";

export interface KpiCardProps {
  title: string;
  value: string | number;
  iconName: IconName;
  iconTone?: "emerald" | "indigo" | "violet" | "amber";
  trend?: {
    percent: number;
    isUp: boolean;
    note: string;
  };
  subtitle?: string;
  testId?: string;
}

const TONE_CLASSES = {
  emerald: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400",
  indigo: "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400",
  violet: "bg-violet-50 text-violet-600 dark:bg-violet-950/40 dark:text-violet-400",
  amber: "bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400",
};

export function KpiCard({
  title,
  value,
  iconName,
  iconTone = "indigo",
  trend,
  subtitle,
  testId,
}: KpiCardProps) {
  return (
    <div
      data-testid={testId}
      className="p-4 rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--fg)] shadow-xs transition-shadow hover:shadow-sm space-y-3"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-[var(--muted)]">{title}</span>
        <div
          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${TONE_CLASSES[iconTone]}`}
        >
          <Icon name={iconName} className="w-4 h-4" />
        </div>
      </div>

      <div className="text-xl font-bold tracking-tight text-[var(--fg)] tabular-nums">
        {value}
      </div>

      {trend && (
        <div className="flex items-center gap-1.5 text-xs">
          <span
            className={`flex items-center gap-0.5 font-semibold ${
              trend.isUp ? "text-[var(--ok)]" : "text-[var(--bad)]"
            }`}
          >
            {trend.isUp ? (
              <Icon name="trending-up" className="w-3.5 h-3.5" />
            ) : (
              <Icon name="trending-down" className="w-3.5 h-3.5" />
            )}
            <span>{trend.isUp ? "+" : ""}{trend.percent}%</span>
          </span>
          <span className="text-[var(--muted)] truncate">{trend.note}</span>
        </div>
      )}

      {subtitle && !trend && (
        <div className="text-xs text-[var(--muted)] truncate">{subtitle}</div>
      )}
    </div>
  );
}
