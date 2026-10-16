import { Button, Input, Select } from "@/components/ui";
import { Icon } from "@/components/common/Icon";

export interface VouchersFilterBarProps {
  query: string;
  onQueryChange: (query: string) => void;
  discountType: string;
  onDiscountTypeChange: (type: string) => void;
  onCreateClick: () => void;
}

export function VouchersFilterBar({
  query,
  onQueryChange,
  discountType,
  onDiscountTypeChange,
  onCreateClick,
}: VouchersFilterBarProps) {
  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
      <div className="flex flex-1 flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-xl">
        {/* Search Input */}
        <div className="relative flex-1">
          <Input
            id="voucher-search"
            type="search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Tìm theo mã voucher hoặc tên chiến dịch…"
            leftIcon={<Icon name="search" size={14} className="text-[var(--muted)]" />}
            className="w-full"
          />
        </div>

        {/* Discount Type Select */}
        <div className="w-full sm:w-52">
          <Select
            id="discount-type-filter"
            value={discountType}
            onChange={(e) => onDiscountTypeChange(e.target.value)}
            options={[
              { value: "", label: "Tất cả hình thức" },
              { value: "PERCENTAGE", label: "Giảm theo phần trăm (%)" },
              { value: "FIXED_AMOUNT", label: "Giảm tiền cố định (₫)" },
              { value: "FREE_SHIPPING", label: "Miễn phí vận chuyển" },
            ]}
          />
        </div>
      </div>

      {/* Create CTA Button */}
      <Button
        type="button"
        variant="primary"
        onClick={onCreateClick}
        className="cursor-pointer shrink-0"
      >
        <Icon name="plus" size={14} />
        <span>Tạo voucher mới</span>
      </Button>
    </div>
  );
}
