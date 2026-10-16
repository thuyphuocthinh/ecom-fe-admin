import { useState } from "react";
import { getDashboardData } from "@/services/dashboard.service";
import { KpiGrid } from "@/components/dashboard/KpiGrid";
import { RevenueChart } from "@/components/dashboard/RevenueChart";
import { TopProductsCard } from "@/components/dashboard/TopProductsCard";
import { TodoListCard } from "@/components/dashboard/TodoListCard";
import { RecentOrdersCard } from "@/components/dashboard/RecentOrdersCard";

type TimeRange = 7 | 14 | 30;

export function DashboardPage() {
  const [range, setRange] = useState<TimeRange>(7);
  const data = getDashboardData(range);

  return (
    <div className="space-y-4">
      {/* Top Range Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-0.5 rounded-lg border border-[var(--line)] bg-[var(--subtle)]">
          {([7, 14, 30] as const).map((days) => (
            <button
              key={days}
              type="button"
              onClick={() => setRange(days)}
              aria-pressed={range === days}
              className={`h-7 px-3 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                range === days
                  ? "bg-[var(--surface)] text-[var(--fg)] shadow-xs"
                  : "text-[var(--muted)] hover:text-[var(--fg)]"
              }`}
            >
              {days} ngày
            </button>
          ))}
        </div>

        <p className="text-xs text-[var(--muted)]">
          Đang xem dữ liệu thống kê trong {range} ngày gần nhất ({data.kpis.revenue.comparisonNote})
        </p>
      </div>

      {/* 4 KPI Cards Grid */}
      <KpiGrid kpis={data.kpis} />

      {/* Row 2: Revenue Chart + Top Products */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2">
          <RevenueChart data={data.chart} />
        </div>
        <div>
          <TopProductsCard products={data.topProducts} />
        </div>
      </div>

      {/* Row 3: Actionable Todo List + Recent Orders Table */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div>
          <TodoListCard items={data.todoList} />
        </div>
        <div className="xl:col-span-2">
          <RecentOrdersCard orders={data.recentOrders} />
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
