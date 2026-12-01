import { AI_TOOL_NAMES } from "../constants/ai-assistant.constants";
import type {
  OpsInventoryRowCard,
  OpsKpiCardSummary,
  OpsOrderCountItem,
  OpsOrderRowCard,
  OpsResultBundle,
  OpsSalesRangeSummaryCard,
  OpsStockRiskRowCard,
  OpsTopProductRowCard,
} from "../types/ai-chat.types";

function parseJsonIfString(raw: unknown): unknown {
  if (typeof raw !== "string") return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function asArray(data: unknown): Record<string, unknown>[] {
  if (Array.isArray(data)) {
    return data.filter(
      (x): x is Record<string, unknown> => !!x && typeof x === "object",
    );
  }
  if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    if (Array.isArray(obj.items)) return asArray(obj.items);
    if (Array.isArray(obj.data)) return asArray(obj.data);
  }
  return [];
}

function parseOrders(raw: unknown): OpsOrderRowCard[] | undefined {
  const rows = asArray(raw)
    .slice(0, 5)
    .map((item): OpsOrderRowCard | null => {
      const id = String(item.id ?? item.orderId ?? "");
      const orderNumber = String(item.orderNumber ?? item.code ?? id);
      const status = String(item.status ?? "");
      if (!orderNumber || !status) return null;
      return {
        id: id || orderNumber,
        orderNumber,
        customerName:
          typeof item.customerName === "string"
            ? item.customerName
            : typeof (item.user as { displayName?: unknown } | undefined)
                  ?.displayName === "string"
              ? String((item.user as { displayName: string }).displayName)
              : undefined,
        paymentMethod:
          typeof item.paymentMethod === "string"
            ? item.paymentMethod
            : undefined,
        status,
        totalAmount:
          typeof item.totalAmount === "number" ? item.totalAmount : undefined,
      };
    })
    .filter((x): x is OpsOrderRowCard => x !== null);

  return rows.length > 0 ? rows : undefined;
}

function parseInventory(raw: unknown): OpsInventoryRowCard[] | undefined {
  const rows = asArray(raw)
    .slice(0, 5)
    .map((item): OpsInventoryRowCard | null => {
      const id = String(item.id ?? item.skuId ?? "");
      const skuCode = String(item.skuCode ?? item.sku ?? id);
      const productName = String(item.productName ?? item.name ?? skuCode);
      const available =
        typeof item.available === "number"
          ? item.available
          : typeof item.stock === "number"
            ? item.stock
            : null;
      if (!skuCode || available === null) return null;
      const stockStatus: OpsInventoryRowCard["stockStatus"] =
        available <= 0 ? "OUT" : available <= 10 ? "LOW" : "OK";
      return {
        id: id || skuCode,
        skuCode,
        productName,
        available,
        stockStatus,
      };
    })
    .filter((x): x is OpsInventoryRowCard => x !== null);

  return rows.length > 0 ? rows : undefined;
}

function parseKpis(raw: unknown): OpsKpiCardSummary | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const obj = raw as Record<string, unknown>;
  const revenue = obj.revenue as
    | { total?: unknown; trendPercent?: unknown }
    | undefined;
  const orders = obj.orders as
    | { total?: unknown; pendingDispatch?: unknown }
    | undefined;
  const summary: OpsKpiCardSummary = {
    revenueTotal:
      typeof revenue?.total === "number" ? revenue.total : undefined,
    revenueTrendPercent:
      typeof revenue?.trendPercent === "number"
        ? revenue.trendPercent
        : undefined,
    ordersTotal: typeof orders?.total === "number" ? orders.total : undefined,
    pendingDispatch:
      typeof orders?.pendingDispatch === "number"
        ? orders.pendingDispatch
        : undefined,
  };
  const hasAny = Object.values(summary).some((v) => v !== undefined);
  return hasAny ? summary : undefined;
}

function parseStockRisks(raw: unknown): OpsStockRiskRowCard[] | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const obj = raw as Record<string, unknown>;
  const list = Array.isArray(obj.atRiskSkus) ? obj.atRiskSkus : [];
  const rows = list
    .slice(0, 5)
    .map((entry): OpsStockRiskRowCard | null => {
      if (!entry || typeof entry !== "object") return null;
      const item = entry as Record<string, unknown>;
      const skuId = String(item.skuId ?? "");
      const skuCode = String(item.skuCode ?? skuId);
      const productName = String(item.productName ?? skuCode);
      const available =
        typeof item.available === "number" ? item.available : null;
      const pendingQty =
        typeof item.pendingQty === "number" ? item.pendingQty : null;
      if (!skuCode || available === null || pendingQty === null) return null;
      const affectedOrderCount = Array.isArray(item.affectedOrderIds)
        ? item.affectedOrderIds.length
        : 0;
      return {
        skuId: skuId || skuCode,
        skuCode,
        productName,
        available,
        pendingQty,
        affectedOrderCount,
      };
    })
    .filter((x): x is OpsStockRiskRowCard => x !== null);

  return rows.length > 0 ? rows : undefined;
}

function parseSalesSummary(raw: unknown): OpsSalesRangeSummaryCard | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const obj = raw as Record<string, unknown>;
  if (
    typeof obj.grossRevenue !== "number" ||
    typeof obj.totalOrders !== "number"
  ) {
    return undefined;
  }
  return {
    totalOrders: obj.totalOrders,
    revenueOrders:
      typeof obj.revenueOrders === "number" ? obj.revenueOrders : undefined,
    cancelledOrders:
      typeof obj.cancelledOrders === "number" ? obj.cancelledOrders : undefined,
    cancelRatePercent:
      typeof obj.cancelRatePercent === "number"
        ? obj.cancelRatePercent
        : undefined,
    grossRevenue: obj.grossRevenue,
    averageOrderValue:
      typeof obj.averageOrderValue === "number"
        ? obj.averageOrderValue
        : undefined,
  };
}

function parseTopProducts(raw: unknown): OpsTopProductRowCard[] | undefined {
  const rows = asArray(raw)
    .slice(0, 5)
    .map((item): OpsTopProductRowCard | null => {
      const id = String(item.id ?? item.skuId ?? "");
      const name = String(item.name ?? item.productName ?? "");
      const soldCount =
        typeof item.soldCount === "number" ? item.soldCount : null;
      const revenue = typeof item.revenue === "number" ? item.revenue : null;
      if (!name || soldCount === null || revenue === null) return null;
      return {
        id: id || name,
        name,
        category:
          typeof item.category === "string" ? item.category : undefined,
        soldCount,
        revenue,
      };
    })
    .filter((x): x is OpsTopProductRowCard => x !== null);

  return rows.length > 0 ? rows : undefined;
}

function parseOrderCounts(raw: unknown): OpsOrderCountItem[] | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const entries = Object.entries(raw as Record<string, unknown>)
    .filter(([, value]) => typeof value === "number" && value >= 0)
    .map(([status, count]) => ({ status, count: count as number }));
  return entries.length > 0 ? entries : undefined;
}

export function extractOpsToolCards(
  toolName: string | undefined,
  rawOutput: unknown,
): OpsResultBundle | null {
  const parsed = parseJsonIfString(rawOutput);
  if (!parsed) return null;

  if (toolName === AI_TOOL_NAMES.LIST_ORDERS) {
    const orders = parseOrders(parsed);
    return orders ? { orders } : null;
  }

  if (toolName === AI_TOOL_NAMES.LIST_INVENTORY) {
    const inventory = parseInventory(parsed);
    return inventory ? { inventory } : null;
  }

  if (toolName === AI_TOOL_NAMES.DASHBOARD_KPIS) {
    const kpis = parseKpis(parsed);
    return kpis ? { kpis } : null;
  }

  if (toolName === AI_TOOL_NAMES.PENDING_STOCK_RISK) {
    const stockRisks = parseStockRisks(parsed);
    return stockRisks ? { stockRisks } : null;
  }

  if (toolName === AI_TOOL_NAMES.SALES_SUMMARY_BY_RANGE) {
    const salesSummary = parseSalesSummary(parsed);
    return salesSummary ? { salesSummary } : null;
  }

  if (toolName === AI_TOOL_NAMES.TOP_PRODUCTS) {
    const topProducts = parseTopProducts(parsed);
    return topProducts ? { topProducts } : null;
  }

  if (toolName === AI_TOOL_NAMES.ORDER_COUNTS) {
    const orderCounts = parseOrderCounts(parsed);
    return orderCounts ? { orderCounts } : null;
  }

  return null;
}
