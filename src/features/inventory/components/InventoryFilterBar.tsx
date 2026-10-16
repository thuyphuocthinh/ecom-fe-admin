import { Icon } from "@/components/common/Icon";
import { Input } from "@/components/ui";
import type { InventoryStatusFilter } from "../types/inventory.types";

export interface InventoryFilterBarProps {
  currentStatus: InventoryStatusFilter;
  onStatusChange: (status: InventoryStatusFilter) => void;
  statusCounts: {
    all: number;
    low: number;
    out: number;
  };
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

const TABS: { key: InventoryStatusFilter; label: string }[] = [
  { key: "", label: "Tất cả" },
  { key: "LOW", label: "Sắp hết" },
  { key: "OUT", label: "Hết hàng" },
];

export function InventoryFilterBar({
  currentStatus,
  onStatusChange,
  statusCounts,
  searchQuery,
  onSearchChange,
}: InventoryFilterBarProps) {
  const getCount = (key: InventoryStatusFilter) => {
    switch (key) {
      case "LOW":
        return statusCounts.low;
      case "OUT":
        return statusCounts.out;
      default:
        return statusCounts.all;
    }
  };

  return (
    <div className="space-y-3 mb-3">
      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Lọc tồn kho theo trạng thái"
        className="flex items-center gap-1 border-b border-[var(--line)] overflow-x-auto"
      >
        {TABS.map((tab) => {
          const isSelected = currentStatus === tab.key;
          const count = getCount(tab.key);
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

      {/* Search Input */}
      <div className="relative w-full sm:w-72">
        <Input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Tìm mã SKU hoặc tên sản phẩm…"
          aria-label="Tìm tồn kho"
          leftIcon={<Icon name="search" size={16} />}
          containerClassName="w-full"
        />
      </div>
    </div>
  );
}
