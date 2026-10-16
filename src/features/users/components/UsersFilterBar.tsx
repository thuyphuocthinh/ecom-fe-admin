import { Icon } from "@/components/common/Icon";
import { Input } from "@/components/ui";

export interface UsersFilterBarProps {
  currentStatus: string;
  onStatusChange: (status: string) => void;
  statusCounts: Record<string, number>;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

const TABS = [
  { key: "", label: "Tất cả" },
  { key: "ACTIVE", label: "Hoạt động" },
  { key: "SUSPENDED", label: "Bị khóa" },
] as const;

export function UsersFilterBar({
  currentStatus,
  onStatusChange,
  statusCounts,
  searchQuery,
  onSearchChange,
}: UsersFilterBarProps) {
  return (
    <div className="space-y-3">
      {/* Status Tabs */}
      <div
        role="tablist"
        aria-label="Lọc người dùng theo trạng thái"
        className="flex items-center gap-1 border-b border-[var(--line)] overflow-x-auto"
      >
        {TABS.map((tab) => {
          const isSelected = currentStatus === tab.key;
          const count = statusCounts[tab.key] ?? 0;
          return (
            <button
              key={tab.key}
              role="tab"
              type="button"
              aria-selected={isSelected}
              onClick={() => onStatusChange(tab.key)}
              className={`relative inline-flex items-center gap-1.5 h-9 px-3 text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                isSelected
                  ? "text-[var(--fg)] font-semibold"
                  : "text-[var(--muted)] hover:text-[var(--fg)]"
              }`}
            >
              <span>{tab.label}</span>
              <span className="text-xs font-mono tabular-nums text-[var(--muted)]">
                {count}
              </span>
              {isSelected && (
                <span
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--accent)]"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Search Bar */}
      <div className="flex flex-wrap items-center gap-2.5">
        <Input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Tìm theo tên, email, SĐT…"
          aria-label="Tìm kiếm người dùng"
          leftIcon={<Icon name="search" size={16} />}
          containerClassName="w-full sm:w-72"
        />
      </div>
    </div>
  );
}
