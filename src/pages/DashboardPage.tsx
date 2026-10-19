import { useState } from "react";
import { Button } from "@/components/ui";
import { PageLoader } from "@/components/common/PageLoader";
import {
  useDashboardQuery,
  KpiGrid,
  RevenueChart,
  TopProductsCard,
  TodoListCard,
  RecentOrdersCard,
} from "@/features/dashboard";

type TimeRange = 7 | 14 | 30;

export function DashboardPage() {
  const [range, setRange] = useState<TimeRange>(7);
  const { data, isError, isFetching, refetch } = useDashboardQuery(range);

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

        {data && (
          <p className="text-xs text-[var(--muted)]">
            Đang xem dữ liệu thống kê trong {range} ngày gần nhất ({data.kpis.revenue.comparisonNote})
          </p>
        )}
      </div>

      {!data && isError && (
        <div
          role="alert"
          className="flex flex-col items-center gap-3 rounded-lg border border-[var(--line)] bg-[var(--surface)] py-16 text-center"
        >
          <p className="text-[13px] text-[var(--fg)]">
            Không tải được số liệu thống kê. Hãy thử lại.
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => void refetch()}
            disabled={isFetching}
          >
            {isFetching ? "Đang tải..." : "Thử lại"}
          </Button>
        </div>
      )}

      {!data && !isError && <PageLoader />}

      {data && (
        <>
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
        </>
      )}
    </div>
  );
}

export default DashboardPage;
