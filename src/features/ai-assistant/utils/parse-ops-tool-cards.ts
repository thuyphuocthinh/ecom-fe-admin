import { AI_TOOL_NAMES } from "../constants/ai-assistant.constants";
import type {
  OpsInventoryRowCard,
  OpsKpiCardSummary,
  OpsOrderRowCard,
  OpsResultBundle,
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

  return null;
}
