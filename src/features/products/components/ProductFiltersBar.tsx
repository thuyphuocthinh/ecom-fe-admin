import { Icon } from "@/components/common/Icon";
import { DebouncedSearchInput, Select, StatusTabs } from "@/components/ui";
import type { CategoryOption } from "../types/product.types";

export interface ProductFiltersBarProps {
  currentStatus: string;
  onStatusChange: (status: string) => void;
  statusCounts: Record<string, number>;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategory: string;
  onCategoryChange: (catId: string) => void;
  categories: CategoryOption[];
}

const TABS = [
  { key: "", label: "Tất cả" },
  { key: "PUBLISHED", label: "Đang bán" },
  { key: "DRAFT", label: "Bản nháp" },
  { key: "ARCHIVED", label: "Lưu trữ" },
] as const;

export function ProductFiltersBar({
  currentStatus,
  onStatusChange,
  statusCounts,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  categories,
}: ProductFiltersBarProps) {
  return (
    <div className="space-y-3">
      {/* Status Tabs */}
      <StatusTabs
        tabs={TABS}
        activeKey={currentStatus}
        onTabChange={onStatusChange}
        getBadgeCount={(key) => statusCounts[key] ?? 0}
        ariaLabel="Lọc sản phẩm theo trạng thái"
      />

      {/* Filter Row: Search + Category + Create Action */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[280px]">
          {/* Search Input */}
          <DebouncedSearchInput
            value={searchQuery}
            onSearch={onSearchChange}
            placeholder="Tìm tên sản phẩm hoặc mã SKU…"
            aria-label="Tìm kiếm sản phẩm"
            leftIcon={<Icon name="search" size={16} />}
            containerClassName="w-full sm:w-72"
          />

          {/* Category Select */}
          <Select
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
            aria-label="Lọc theo danh mục"
            containerClassName="w-auto min-w-[160px]"
          >
            <option value="">Tất cả danh mục</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.parentId ? `  ↳ ${c.name}` : c.name}
              </option>
            ))}
          </Select>
        </div>
      </div>
    </div>
  );
}
