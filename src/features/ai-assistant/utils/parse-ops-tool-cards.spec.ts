import { describe, expect, it } from "vitest";
import { AI_TOOL_NAMES } from "../constants/ai-assistant.constants";
import { extractOpsToolCards } from "./parse-ops-tool-cards";

describe("extractOpsToolCards", () => {
  it("extracts up to 5 order cards from admin_list_orders payload", () => {
    const payload = {
      items: [
        {
          id: "o-1",
          orderNumber: "ORD-2026-0412",
          user: { displayName: "Nguyễn Minh Anh" },
          paymentMethod: "COD",
          status: "CONFIRMED",
          totalAmount: 1250000,
        },
      ],
    };

    const bundle = extractOpsToolCards(AI_TOOL_NAMES.LIST_ORDERS, payload);
    expect(bundle?.orders).toEqual([
      {
        id: "o-1",
        orderNumber: "ORD-2026-0412",
        customerName: "Nguyễn Minh Anh",
        paymentMethod: "COD",
        status: "CONFIRMED",
        totalAmount: 1250000,
      },
    ]);
  });

  it("classifies OUT / LOW / OK inventory levels safely from list_inventory JSON string", () => {
    const rawJson = JSON.stringify({
      data: [
        { id: "i-1", skuCode: "SKU-1", productName: "Balo", available: 0 },
        { id: "i-2", skuCode: "SKU-2", productName: "Áo Thun", available: 4 },
        { id: "i-3", skuCode: "SKU-3", productName: "Mũ", available: 25 },
      ],
    });

    const bundle = extractOpsToolCards(AI_TOOL_NAMES.LIST_INVENTORY, rawJson);
    expect(bundle?.inventory).toEqual([
      { id: "i-1", skuCode: "SKU-1", productName: "Balo", available: 0, stockStatus: "OUT" },
      { id: "i-2", skuCode: "SKU-2", productName: "Áo Thun", available: 4, stockStatus: "LOW" },
      { id: "i-3", skuCode: "SKU-3", productName: "Mũ", available: 25, stockStatus: "OK" },
    ]);
  });

  it("extracts KPI metrics and ignores malformed or unrelated tools", () => {
    const kpiBundle = extractOpsToolCards(AI_TOOL_NAMES.DASHBOARD_KPIS, {
      revenue: { total: 48650000, trendPercent: 14.2 },
      orders: { total: 184, pendingDispatch: 7 },
    });

    expect(kpiBundle?.kpis).toEqual({
      revenueTotal: 48650000,
      revenueTrendPercent: 14.2,
      ordersTotal: 184,
      pendingDispatch: 7,
    });
    expect(extractOpsToolCards(AI_TOOL_NAMES.LIST_ORDERS, "{bad")).toBeNull();
    expect(extractOpsToolCards("unknown_tool", { foo: "bar" })).toBeNull();
  });

  it("extracts stockRisks, salesSummary, topProducts, and orderCounts cards", () => {
    const riskBundle = extractOpsToolCards(AI_TOOL_NAMES.PENDING_STOCK_RISK, {
      checkedOrderItems: 10,
      atRiskSkus: [
        {
          skuId: "sku-1",
          skuCode: "AO-DEN-M",
          productName: "Áo Đen",
          available: 2,
          pendingQty: 5,
          affectedOrderIds: ["o-1", "o-2"],
        },
      ],
    });
    expect(riskBundle?.stockRisks).toEqual([
      {
        skuId: "sku-1",
        skuCode: "AO-DEN-M",
        productName: "Áo Đen",
        available: 2,
        pendingQty: 5,
        affectedOrderCount: 2,
      },
    ]);

    const summaryBundle = extractOpsToolCards(
      AI_TOOL_NAMES.SALES_SUMMARY_BY_RANGE,
      {
        totalOrders: 40,
        revenueOrders: 36,
        cancelledOrders: 4,
        cancelRatePercent: 10,
        grossRevenue: 18000000,
        averageOrderValue: 500000,
      },
    );
    expect(summaryBundle?.salesSummary).toMatchObject({
      totalOrders: 40,
      cancelRatePercent: 10,
      grossRevenue: 18000000,
      averageOrderValue: 500000,
    });

    const topBundle = extractOpsToolCards(AI_TOOL_NAMES.TOP_PRODUCTS, [
      {
        id: "sku-9",
        name: "Balo Laptop",
        category: "Phụ kiện",
        soldCount: 25,
        revenue: 12500000,
      },
    ]);
    expect(topBundle?.topProducts).toEqual([
      {
        id: "sku-9",
        name: "Balo Laptop",
        category: "Phụ kiện",
        soldCount: 25,
        revenue: 12500000,
      },
    ]);

    const countsBundle = extractOpsToolCards(AI_TOOL_NAMES.ORDER_COUNTS, {
      PENDING: 4,
      CONFIRMED: 9,
    });
    expect(countsBundle?.orderCounts).toEqual([
      { status: "PENDING", count: 4 },
      { status: "CONFIRMED", count: 9 },
    ]);
  });
});
