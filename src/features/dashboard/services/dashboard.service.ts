import { api } from "@/libs/api";
import type { Order } from "@/features/orders/types/order.types";

export interface DashboardKpis {
  revenue: {
    total: number;
    trendPercent: number;
    trendUp: boolean;
    comparisonNote: string;
  };
  orders: {
    total: number;
    pendingDispatch: number;
  };
  products: {
    totalProducts: number;
    totalSkus: number;
    draftCount: number;
  };
  users: {
    totalCustomers: number;
    suspendedCount: number;
  };
}

export interface ChartDataPoint {
  label: string;
  current: number;
  previous: number;
}

export interface TopProduct {
  id: string;
  name: string;
  category: string;
  soldCount: number;
  revenue: number;
}

export interface TodoItem {
  id: string;
  title: string;
  count: number;
  tone: "warn" | "bad" | "info";
  path: string;
}

export interface DashboardData {
  rangeDays: 7 | 14 | 30;
  kpis: DashboardKpis;
  chart: ChartDataPoint[];
  topProducts: TopProduct[];
  todoList: TodoItem[];
  recentOrders: Order[];
}

/**
 * Pure Admin Dashboard API Service:
 * Directly calls backend /admin/dashboard endpoints with zero mock fallback.
 */
export const dashboardService = {
  async getKpis(rangeDays = 7): Promise<DashboardKpis> {
    const res = await api.get("/admin/dashboard/kpis", {
      query: { rangeDays },
    });
    return res.data;
  },

  async getRevenueChart(rangeDays = 7): Promise<ChartDataPoint[]> {
    const res = await api.get("/admin/dashboard/revenue-chart", {
      query: { rangeDays },
    });
    return res.data;
  },

  async getTopProducts(limit = 5): Promise<TopProduct[]> {
    const res = await api.get("/admin/dashboard/top-products", {
      query: { limit },
    });
    return res.data;
  },

  async getDashboardData(rangeDays: 7 | 14 | 30 = 7): Promise<DashboardData> {
    const [kpis, chart, topProducts, ordersRes, inventoryStats, productsRes] =
      await Promise.all([
        this.getKpis(rangeDays),
        this.getRevenueChart(rangeDays),
        this.getTopProducts(5),
        api.get("/admin/orders", { query: { limit: 5 } }).catch(() => ({ data: [] })),
        // The backend counts the low-stock SKUs; the first page of the list would stop at 10
        api.get("/admin/inventory/stats").catch(() => ({ data: null })),
        // A failed count must not take the whole dashboard down
        api.get("/admin/catalog/products/counts").catch(() => null),
      ]);

    const pendingOrdersCount = kpis.orders.pendingDispatch;
    const lowStockCount = inventoryStats?.data?.lowStockCount ?? 0;
    const draftCount = productsRes?.data?.DRAFT ?? kpis.products.draftCount;

    const todoList: TodoItem[] = [
      {
        id: "td1",
        title: "Đơn hàng CONFIRMED chờ chuyển giao vận",
        count: pendingOrdersCount,
        tone: "warn",
        path: "/orders?status=CONFIRMED",
      },
      {
        id: "td2",
        title: "Biến thể SKU có tồn kho dưới ngưỡng an toàn (< 10)",
        count: lowStockCount,
        tone: "bad",
        path: "/inventory?status=LOW",
      },
      {
        id: "td3",
        title: "Sản phẩm bản nháp (DRAFT) chưa xuất bản",
        count: draftCount,
        tone: "info",
        path: "/products?status=DRAFT",
      },
    ];

    return {
      rangeDays,
      kpis,
      chart,
      topProducts,
      todoList,
      recentOrders: ordersRes?.data || [],
    };
  },
};
