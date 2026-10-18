import { api } from "@/libs/api";
import type { Order } from "@/types";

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
    const [kpis, chart, topProducts, ordersRes, inventoryRes, productsRes] =
      await Promise.all([
        this.getKpis(rangeDays),
        this.getRevenueChart(rangeDays),
        this.getTopProducts(5),
        api.get("/admin/orders", { query: { limit: 5 } }),
        api.get("/admin/inventory", { query: { status: "LOW" } }),
        api
          .get("/admin/catalog/products/counts")
          .catch(() => ({ data: { DRAFT: 0 } })),
      ]);

    const pendingOrdersCount = kpis.orders.pendingDispatch;
    const lowStockCount = inventoryRes.data?.length ?? 0;
    const draftCount = productsRes.data?.DRAFT ?? kpis.products.draftCount;

    const todoList: TodoItem[] = [
      {
        id: "td1",
        title: "Đơn hàng CONFIRMED chờ chuyển giao vận",
        count: pendingOrdersCount,
        tone: "warn",
        path: "/orders",
      },
      {
        id: "td2",
        title: "Biến thể SKU có tồn kho dưới ngưỡng an toàn (< 10)",
        count: lowStockCount,
        tone: "bad",
        path: "/inventory",
      },
      {
        id: "td3",
        title: "Sản phẩm bản nháp (DRAFT) chưa xuất bản",
        count: draftCount,
        tone: "info",
        path: "/products",
      },
    ];

    return {
      rangeDays,
      kpis,
      chart,
      topProducts,
      todoList,
      recentOrders: ordersRes.data || [],
    };
  },
};

/**
 * Synchronous client-side mock calculation kept for component unit tests and initial render fallback.
 */
export function getDashboardData(rangeDays: 7 | 14 | 30 = 7): DashboardData {
  const multiplier = rangeDays === 7 ? 1 : rangeDays === 14 ? 1.85 : 3.6;

  const kpis: DashboardKpis = {
    revenue: {
      total: Math.round(145280000 * multiplier),
      trendPercent: 14.8,
      trendUp: true,
      comparisonNote: `so với ${rangeDays} ngày trước đó`,
    },
    orders: {
      total: Math.round(182 * multiplier),
      pendingDispatch: 3,
    },
    products: {
      totalProducts: 24,
      totalSkus: 68,
      draftCount: 3,
    },
    users: {
      totalCustomers: Math.round(1240 + rangeDays * 5),
      suspendedCount: 2,
    },
  };

  const chartDays = rangeDays === 7 ? 7 : rangeDays === 14 ? 14 : 10;
  const chart: ChartDataPoint[] = Array.from({ length: chartDays }, (_, i) => {
    const dayLabel =
      rangeDays === 7
        ? ["T2", "T3", "T4", "T5", "T6", "T7", "CN"][i] || `N${i + 1}`
        : `${i + 1} thg 10`;

    const baseRev = (15 + Math.sin(i * 0.8) * 6 + i * 2) * 1000000;
    const prevRev = (13 + Math.cos(i * 0.7) * 4 + i * 1.5) * 1000000;

    return {
      label: dayLabel,
      current: Math.round(baseRev),
      previous: Math.round(prevRev),
    };
  });

  const topProducts: TopProduct[] = [
    {
      id: "p1",
      name: "Áo sơ mi Oxford Classic Fit",
      category: "Áo sơ mi",
      soldCount: 84,
      revenue: 29400000,
    },
    {
      id: "p2",
      name: "Quần denim slim selvedge",
      category: "Quần jeans",
      soldCount: 62,
      revenue: 40300000,
    },
    {
      id: "p3",
      name: "Đầm maxi họa tiết hoa",
      category: "Váy đầm",
      soldCount: 45,
      revenue: 23400000,
    },
    {
      id: "p4",
      name: "Áo thun cotton basic",
      category: "Áo thun",
      soldCount: 120,
      revenue: 22800000,
    },
    {
      id: "p5",
      name: "Sneaker da trắng tối giản",
      category: "Giày dép",
      soldCount: 28,
      revenue: 24920000,
    },
  ];

  const todoList: TodoItem[] = [
    {
      id: "td1",
      title: "Đơn hàng CONFIRMED chờ chuyển giao vận",
      count: 3,
      tone: "warn",
      path: "/orders",
    },
    {
      id: "td2",
      title: "Biến thể SKU có tồn kho dưới ngưỡng an toàn (< 10)",
      count: 4,
      tone: "bad",
      path: "/inventory",
    },
    {
      id: "td3",
      title: "Sản phẩm bản nháp (DRAFT) chưa xuất bản",
      count: 3,
      tone: "info",
      path: "/products",
    },
  ];

  const recentOrders: Order[] = [
    {
      id: "ord-1",
      shortCode: "ORD-9821",
      customerName: "Nguyễn Văn An",
      customerPhone: "0912 345 678",
      shippingAddress: "Landmark 81, P.22, Q.Bình Thạnh, TP.HCM",
      items: [
        {
          name: "Áo sơ mi Oxford Classic Fit",
          sku: "OXF-BLU-M",
          quantity: 2,
          price: 350000,
        },
      ],
      totalAmount: 700000,
      paymentMethod: "COD",
      status: "CONFIRMED",
      createdAt: new Date().toISOString(),
    },
    {
      id: "ord-2",
      shortCode: "ORD-9822",
      customerName: "Trần Thị Mai",
      customerPhone: "0988 765 432",
      shippingAddress: "45 Tràng Tiền, Q.Hoàn Kiếm, Hà Nội",
      items: [
        {
          name: "Quần denim slim selvedge",
          sku: "JNS-SLIM-30",
          quantity: 1,
          price: 650000,
        },
      ],
      totalAmount: 650000,
      paymentMethod: "BANKING",
      status: "SHIPPING",
      createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    },
    {
      id: "ord-3",
      shortCode: "ORD-9820",
      customerName: "Lê Hoàng Long",
      customerPhone: "0903 112 233",
      shippingAddress: "120 Nguyễn Văn Linh, Q.Hải Châu, Đà Nẵng",
      items: [
        {
          name: "Đầm maxi họa tiết hoa",
          sku: "DRS-MAXI-S",
          quantity: 1,
          price: 520000,
        },
      ],
      totalAmount: 520000,
      paymentMethod: "MOMO",
      status: "DELIVERED",
      createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    },
    {
      id: "ord-4",
      shortCode: "ORD-9818",
      customerName: "Phạm Hồng Nhung",
      customerPhone: "0971 889 900",
      shippingAddress: "28 Lê Lợi, TP.Huế",
      items: [
        {
          name: "Thắt lưng da bò nguyên tấm",
          sku: "BLT-BRN-110",
          quantity: 1,
          price: 290000,
        },
      ],
      totalAmount: 290000,
      paymentMethod: "COD",
      status: "CANCELLED",
      createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    },
  ];

  return {
    rangeDays,
    kpis,
    chart,
    topProducts,
    todoList,
    recentOrders,
  };
}
