import { Icon } from "@/components/common/Icon";
import { DebouncedSearchInput, StatusTabs } from "@/components/ui";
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
      <StatusTabs
        tabs={TABS}
        activeKey={currentStatus}
        onTabChange={onStatusChange}
        getBadgeCount={getCount}
        ariaLabel="Lọc tồn kho theo trạng thái"
      />

      {/* Search Input */}
      <DebouncedSearchInput
        value={searchQuery}
        onSearch={onSearchChange}
        placeholder="Tìm mã SKU hoặc tên sản phẩm…"
        aria-label="Tìm tồn kho"
        leftIcon={<Icon name="search" size={16} />}
        containerClassName="w-full sm:w-72"
      />
    </div>
  );
}
