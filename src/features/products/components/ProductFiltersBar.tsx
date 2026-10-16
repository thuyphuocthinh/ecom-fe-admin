import { Icon } from "@/components/common/Icon";
import { Input, Select } from "@/components/ui";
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
      <div
        role="tablist"
        aria-label="Lọc sản phẩm theo trạng thái"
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
                  className="absolute left-2 right-2 bottom-[-1px] h-0.5 rounded-full bg-[var(--accent)]"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Filter Row: Search + Category + Create Action */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[280px]">
          {/* Search Input */}
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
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
