import { KpiCard } from "@/features/dashboard/components/KpiCard";
import { formatCurrency, formatNumber } from "@/utils/format";
import type { VoucherKpiSummary } from "../types/voucher.types";

export interface VoucherKpiCardsProps {
  kpis?: VoucherKpiSummary;
  isLoading?: boolean;
}

export function VoucherKpiCards({ kpis, isLoading }: VoucherKpiCardsProps) {
  if (isLoading || !kpis) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-28 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4 animate-pulse"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
      <KpiCard
        title="Voucher đang chạy"
        value={`${kpis.activeCount} mã`}
        iconName="ticket"
        iconTone="emerald"
        subtitle="Chiến dịch đang có hiệu lực"
        testId="kpi-active-vouchers"
      />
      <KpiCard
        title="Tổng lượt sử dụng"
        value={`${formatNumber(kpis.totalUsedCount)} lượt`}
        iconName="shopping-bag"
        iconTone="indigo"
        subtitle="Đã áp dụng vào đơn hàng"
        testId="kpi-total-used"
      />
      <KpiCard
        title="Doanh số kích cầu"
        value={formatCurrency(kpis.totalRevenueDriven)}
        iconName="dollar-sign"
        iconTone="violet"
        subtitle="Tổng giá trị đơn có dùng mã"
        testId="kpi-revenue-driven"
      />
      <KpiCard
        title="Ngân sách đã giảm"
        value={formatCurrency(kpis.totalDiscountAmount)}
        iconName="sparkles"
        iconTone="amber"
        subtitle="Tổng số tiền shop đã tài trợ"
        testId="kpi-discount-amount"
      />
    </div>
  );
}
