import { DollarSign, ShoppingCart, Box, Users } from "lucide-react";
import type { DashboardKpis } from "@/services/dashboard.service";
import { formatCurrency, formatNumber } from "@/utils/format";
import { KpiCard } from "./KpiCard";

export interface KpiGridProps {
  kpis: DashboardKpis;
}

export function KpiGrid({ kpis }: KpiGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
      {/* 1. Revenue */}
      <KpiCard
        testId="kpi-revenue"
        title="Tổng doanh thu"
        value={formatCurrency(kpis.revenue.total)}
        icon={DollarSign}
        iconTone="emerald"
        trend={{
          percent: kpis.revenue.trendPercent,
          isUp: kpis.revenue.trendUp,
          note: kpis.revenue.comparisonNote,
        }}
      />

      {/* 2. Orders */}
      <KpiCard
        testId="kpi-orders"
        title="Đơn hàng"
        value={`${formatNumber(kpis.orders.total)} đơn`}
        icon={ShoppingCart}
        iconTone="indigo"
        subtitle={`${kpis.orders.pendingDispatch} đơn CONFIRMED chờ giao`}
      />

      {/* 3. Products */}
      <KpiCard
        testId="kpi-products"
        title="Sản phẩm đang bán"
        value={`${kpis.products.totalProducts} SP (${kpis.products.totalSkus} SKUs)`}
        icon={Box}
        iconTone="violet"
        subtitle={`${kpis.products.draftCount} bản nháp DRAFT`}
      />

      {/* 4. Customers */}
      <KpiCard
        testId="kpi-users"
        title="Khách hàng"
        value={`${formatNumber(kpis.users.totalCustomers)} KH`}
        icon={Users}
        iconTone="amber"
        subtitle={`${kpis.users.suspendedCount} tài khoản bị khóa`}
      />
    </div>
  );
}
