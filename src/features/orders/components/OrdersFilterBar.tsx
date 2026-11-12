import { Icon } from "@/components/common/Icon";
import { DebouncedSearchInput, Select, StatusTabs } from "@/components/ui";
import {
  ORDER_STATUSES,
  PAYMENT_LABELS,
  PAYMENT_METHODS,
} from "../types/order.types";
import { ORDER_STATUS_CONFIG } from "./OrderStatusBadge";

export interface OrdersFilterBarProps {
  currentStatus: string;
  onStatusChange: (status: string) => void;
  statusCounts: Record<string, number>;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedPayment: string;
  onPaymentChange: (payment: string) => void;
  selectedPeriod: number;
  onPeriodChange: (days: number) => void;
}

// One tab per status the backend knows, labelled like the status badge, so no order is hidden
const TABS = [
  { key: "", label: "Tất cả" },
  ...ORDER_STATUSES.map((status) => ({
    key: status,
    label: ORDER_STATUS_CONFIG[status].label,
  })),
];

export function OrdersFilterBar({
  currentStatus,
  onStatusChange,
  statusCounts,
  searchQuery,
  onSearchChange,
  selectedPayment,
  onPaymentChange,
  selectedPeriod,
  onPeriodChange,
}: OrdersFilterBarProps) {
  return (
    <div className="space-y-3">
      {/* Status Tabs */}
      <StatusTabs
        tabs={TABS}
        activeKey={currentStatus}
        onTabChange={onStatusChange}
        getBadgeCount={(key) => statusCounts[key] ?? 0}
        ariaLabel="Lọc đơn hàng theo trạng thái"
      />

      {/* Filter Controls Row */}
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Search Input */}
        <DebouncedSearchInput
          value={searchQuery}
          onSearch={onSearchChange}
          placeholder="Tìm theo mã đơn, tên khách, SĐT…"
          aria-label="Tìm kiếm đơn hàng"
          leftIcon={<Icon name="search" size={16} />}
          containerClassName="w-full sm:w-72"
        />

        {/* Payment Method Select */}
        <Select
          value={selectedPayment}
          onChange={(e) => onPaymentChange(e.target.value)}
          aria-label="Lọc theo phương thức thanh toán"
          containerClassName="w-full sm:w-auto sm:min-w-[170px]"
        >
          <option value="">Tất cả thanh toán</option>
          {PAYMENT_METHODS.map((method) => (
            <option key={method} value={method}>
              {PAYMENT_LABELS[method]}
            </option>
          ))}
        </Select>

        {/* Period Select */}
        <Select
          value={String(selectedPeriod)}
          onChange={(e) => onPeriodChange(Number(e.target.value))}
          aria-label="Lọc theo khoảng thời gian"
          containerClassName="w-full sm:w-auto sm:min-w-[140px]"
        >
          <option value="0">Mọi thời gian</option>
          <option value="1">Hôm nay</option>
          <option value="7">7 ngày qua</option>
          <option value="30">30 ngày qua</option>
        </Select>
      </div>
    </div>
  );
}
