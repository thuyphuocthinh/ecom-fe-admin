import { cx } from "@/utils/cx";

export interface StatusTabItem<T extends string> {
  key: T;
  label: string;
}

export interface StatusTabsProps<T extends string> {
  tabs: readonly StatusTabItem<T>[] | StatusTabItem<T>[];
  activeKey: T;
  onTabChange: (key: T) => void;
  getBadgeCount?: (key: T) => number | undefined;
  ariaLabel?: string;
  className?: string;
}

export function StatusTabs<T extends string>({
  tabs,
  activeKey,
  onTabChange,
  getBadgeCount,
  ariaLabel = "Bộ lọc trạng thái",
  className,
}: StatusTabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cx(
        "flex items-center gap-1 border-b border-[var(--line)] overflow-x-auto",
        className
      )}
    >
      {tabs.map((tab) => {
        const isSelected = activeKey === tab.key;
        const count = getBadgeCount ? getBadgeCount(tab.key) : undefined;

        return (
          <button
            key={tab.key}
            role="tab"
            type="button"
            aria-selected={isSelected}
            onClick={() => onTabChange(tab.key)}
            className={cx(
              "relative inline-flex items-center gap-1.5 h-9 px-3 text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer",
              isSelected
                ? "text-[var(--fg)] font-semibold"
                : "text-[var(--muted)] hover:text-[var(--fg)]"
            )}
          >
            <span>{tab.label}</span>
            {count !== undefined && (
              <span className="text-xs font-mono tabular-nums text-[var(--muted)]">
                {count}
              </span>
            )}
            {isSelected && (
              <span
                className="absolute left-2 right-2 bottom-[-1px] h-0.5 rounded-full bg-[var(--accent)]"
                aria-hidden="true"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
