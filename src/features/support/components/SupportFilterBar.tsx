import { Button, DebouncedSearchInput, Select } from "@/components/ui";
import {
  SUPPORT_CATEGORY_LABELS,
  SUPPORT_PRIORITY_LABELS,
} from "../constants/support.constants";
import type {
  SupportTicketCategory,
  SupportTicketPriority,
} from "../types/support.types";

const CATEGORY_FILTER_OPTIONS = [
  { value: "", label: "Tất cả danh mục" },
  { value: "ORDER_ISSUE", label: SUPPORT_CATEGORY_LABELS.ORDER_ISSUE },
  { value: "RETURN_REFUND", label: SUPPORT_CATEGORY_LABELS.RETURN_REFUND },
  { value: "PAYMENT", label: SUPPORT_CATEGORY_LABELS.PAYMENT },
  { value: "PRODUCT_INQUIRY", label: SUPPORT_CATEGORY_LABELS.PRODUCT_INQUIRY },
  { value: "OTHER", label: SUPPORT_CATEGORY_LABELS.OTHER },
];

const PRIORITY_FILTER_OPTIONS = [
  { value: "", label: "Tất cả mức ưu tiên" },
  { value: "URGENT", label: SUPPORT_PRIORITY_LABELS.URGENT },
  { value: "HIGH", label: SUPPORT_PRIORITY_LABELS.HIGH },
  { value: "NORMAL", label: SUPPORT_PRIORITY_LABELS.NORMAL },
];

export interface SupportFilterBarProps {
  search: string;
  category: SupportTicketCategory | "";
  priority: SupportTicketPriority | "";
  unassignedOnly: boolean;
  hasActiveFilters: boolean;
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: SupportTicketCategory | "") => void;
  onPriorityChange: (value: SupportTicketPriority | "") => void;
  onToggleUnassigned: () => void;
  onReset: () => void;
}

export function SupportFilterBar({
  search,
  category,
  priority,
  unassignedOnly,
  hasActiveFilters,
  onSearchChange,
  onCategoryChange,
  onPriorityChange,
  onToggleUnassigned,
  onReset,
}: SupportFilterBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <div className="w-full sm:w-72">
        <DebouncedSearchInput
          value={search}
          onSearch={onSearchChange}
          placeholder="Tìm mã phiếu, tiêu đề, email, mã đơn..."
        />
      </div>

      <div className="w-48">
        <Select
          aria-label="Lọc theo danh mục"
          value={category}
          onChange={(e) =>
            onCategoryChange(e.target.value as SupportTicketCategory | "")
          }
          options={CATEGORY_FILTER_OPTIONS}
        />
      </div>

      <div className="w-44">
        <Select
          aria-label="Lọc theo độ ưu tiên"
          value={priority}
          onChange={(e) =>
            onPriorityChange(e.target.value as SupportTicketPriority | "")
          }
          options={PRIORITY_FILTER_OPTIONS}
        />
      </div>

      <Button
        variant={unassignedOnly ? "primary" : "secondary"}
        size="sm"
        onClick={onToggleUnassigned}
      >
        Chưa có người nhận
      </Button>

      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={onReset}>
          Đặt lại
        </Button>
      )}
    </div>
  );
}
