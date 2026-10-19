import type { DashboardData } from "@/features/dashboard";

/** A dashboard answer for tests that stand in for the API. */
export function dashboardFor(
  rangeDays: 7 | 14 | 30,
  revenue: number,
  orders: number,
): DashboardData {
  return {
    rangeDays,
    kpis: {
      revenue: {
        total: revenue,
        trendPercent: 5,
        trendUp: true,
        comparisonNote: `so với ${rangeDays} ngày trước đó`,
      },
      orders: { total: orders, pendingDispatch: 4 },
      products: { totalProducts: 12, totalSkus: 30, draftCount: 2 },
      users: { totalCustomers: 80, suspendedCount: 1 },
    },
    chart: [{ label: "T2", current: 1000000, previous: 800000 }],
    topProducts: [
      { id: "sku-1", name: "Áo thun Cotton", category: "Áo", soldCount: 9, revenue: 900000 },
    ],
    todoList: [
      { id: "td1", title: "Đơn hàng CONFIRMED chờ chuyển giao vận", count: 4, tone: "warn", path: "/orders?status=CONFIRMED" },
    ],
    recentOrders: [
      {
        id: "ord-7001",
        shortCode: "7001",
        customerName: "Lê Văn Bình",
        customerPhone: "0900 000 001",
        shippingAddress: "1 Lê Lợi, Hà Nội",
        items: [],
        totalAmount: 450000,
        paymentMethod: "COD",
        status: "CONFIRMED",
        createdAt: "2026-10-18T08:00:00.000Z",
      },
    ],
  };
}
