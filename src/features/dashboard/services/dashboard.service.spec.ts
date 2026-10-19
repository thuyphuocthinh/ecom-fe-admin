import { describe, it, expect, vi, beforeEach } from "vitest";
import { api } from "@/libs/api";
import {
  dashboardService,
  type DashboardKpis,
  type ChartDataPoint,
  type TopProduct,
} from "./dashboard.service";

describe("dashboardService (Pure Admin API)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  const mockKpis: DashboardKpis = {
    revenue: {
      total: 150000000,
      trendPercent: 12.5,
      trendUp: true,
      comparisonNote: "so với 7 ngày trước đó",
    },
    orders: {
      total: 180,
      pendingDispatch: 5,
    },
    products: {
      totalProducts: 25,
      totalSkus: 70,
      draftCount: 2,
    },
    users: {
      totalCustomers: 1250,
      suspendedCount: 1,
    },
  };

  const mockChart: ChartDataPoint[] = [
    { label: "T2", current: 20000000, previous: 18000000 },
  ];

  const mockTopProducts: TopProduct[] = [
    {
      id: "prod-1",
      name: "Áo sơ mi Oxford",
      category: "Áo sơ mi",
      soldCount: 50,
      revenue: 17500000,
    },
  ];

  it("getKpis: calls GET /admin/dashboard/kpis with rangeDays", async () => {
    const getSpy = vi.spyOn(api, "get").mockResolvedValueOnce({
      data: mockKpis,
      replayed: false,
    });

    const result = await dashboardService.getKpis(7);

    expect(getSpy).toHaveBeenCalledWith("/admin/dashboard/kpis", {
      query: { rangeDays: 7 },
    });
    expect(result).toEqual(mockKpis);
  });

  it("getRevenueChart: calls GET /admin/dashboard/revenue-chart with rangeDays", async () => {
    const getSpy = vi.spyOn(api, "get").mockResolvedValueOnce({
      data: mockChart,
      replayed: false,
    });

    const result = await dashboardService.getRevenueChart(14);

    expect(getSpy).toHaveBeenCalledWith("/admin/dashboard/revenue-chart", {
      query: { rangeDays: 14 },
    });
    expect(result).toEqual(mockChart);
  });

  it("getTopProducts: calls GET /admin/dashboard/top-products with limit", async () => {
    const getSpy = vi.spyOn(api, "get").mockResolvedValueOnce({
      data: mockTopProducts,
      replayed: false,
    });

    const result = await dashboardService.getTopProducts(10);

    expect(getSpy).toHaveBeenCalledWith("/admin/dashboard/top-products", {
      query: { limit: 10 },
    });
    expect(result).toEqual(mockTopProducts);
  });

  it("getDashboardData: aggregates kpis, chart, top products and pending items", async () => {
    vi.spyOn(api, "get").mockImplementation(async (path: string) => {
      if (path === "/admin/dashboard/kpis") return { data: mockKpis, replayed: false };
      if (path === "/admin/dashboard/revenue-chart") return { data: mockChart, replayed: false };
      if (path === "/admin/dashboard/top-products") return { data: mockTopProducts, replayed: false };
      if (path === "/admin/orders") return { data: [], replayed: false };
      if (path === "/admin/inventory/stats")
        return {
          data: { totalSkus: 40, totalStock: 900, lowStockCount: 17, outOfStockCount: 2 },
          replayed: false,
        };
      if (path === "/admin/catalog/products/counts") return { data: { DRAFT: 3 }, replayed: false };
      return { data: null, replayed: false };
    });

    const result = await dashboardService.getDashboardData(7);

    expect(result.rangeDays).toBe(7);
    expect(result.kpis).toEqual(mockKpis);
    expect(result.chart).toEqual(mockChart);
    expect(result.topProducts).toEqual(mockTopProducts);
    expect(result.todoList.length).toBe(3);
    // The low-stock number is the backend's count (17), not the length of a first page of 10
    expect(result.todoList.find((t) => t.id === "td2")?.count).toBe(17);
    expect(result.todoList.find((t) => t.id === "td3")?.count).toBe(3);
  });
});
