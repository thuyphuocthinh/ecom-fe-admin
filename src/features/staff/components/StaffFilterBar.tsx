import { Icon } from "@/components/common/Icon";
import { DebouncedSearchInput, StatusTabs } from "@/components/ui";

export interface StaffFilterBarProps {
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

export function StaffFilterBar({
  currentStatus,
  onStatusChange,
  statusCounts,
  searchQuery,
  onSearchChange,
}: StaffFilterBarProps) {
  return (
    <div className="space-y-3">
      {/* Status Tabs */}
      <StatusTabs
        tabs={TABS}
        activeKey={currentStatus}
        onTabChange={onStatusChange}
        getBadgeCount={(key) => statusCounts[key] ?? 0}
        ariaLabel="Lọc nhân viên theo trạng thái"
      />

      {/* Search Bar */}
      <div className="flex flex-wrap items-center gap-2.5">
        <DebouncedSearchInput
          value={searchQuery}
          onSearch={onSearchChange}
          placeholder="Tìm theo tên, email, SĐT nhân viên…"
          aria-label="Tìm kiếm nhân viên"
          leftIcon={<Icon name="search" size={16} />}
          containerClassName="w-full sm:w-72"
        />
      </div>
    </div>
  );
}
