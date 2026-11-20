import { api, toPagedList, type PagedList } from "@/libs/api";
import type { Order, OrderFilterParams, AdminOrderDetail } from "../types/order.types";

/**
 * Pure Admin Order API Service:
 * Strictly encapsulates HTTP requests to real backend admin order endpoints.
 * Zero mock fallback.
 */
export interface ShipOrderPayload {
  weightInGrams?: number;
  length?: number;
  width?: number;
  height?: number;
  note?: string;
  requiredNote?: "CHOXEMHANGKHONGTHU" | "CHOTHUBANG" | "KHONGCHOXEMHANG";
}

export const orderService = {
  async getOrders(filters: OrderFilterParams = {}): Promise<PagedList<Order>> {
    const createdFrom = filters.periodDays
      ? new Date(Date.now() - filters.periodDays * 86400 * 1000).toISOString()
      : undefined;

    const res = await api.get("/admin/orders", {
      query: {
        page: filters.page,
        limit: filters.limit,
        status: filters.status || undefined,
        paymentMethod: filters.paymentMethod || undefined,
        createdFrom,
        q: filters.query || undefined,
      },
    });

    return toPagedList(res, filters);
  },

  async getOrderCounts(): Promise<Record<string, number>> {
    const res = await api.get("/admin/orders/counts");
    return res.data;
  },

  async getOrderDetail(id: string): Promise<AdminOrderDetail> {
    const res = await api.get("/admin/orders/{id}", {
      params: { id },
    });
    return res.data;
  },

  async cancelOrder(id: string, reason?: string): Promise<AdminOrderDetail> {
    const res = await api.post("/admin/orders/{id}/cancel", {
      params: { id },
      body: { reason },
    });
    return res.data;
  },

  async shipOrder(id: string, payload?: ShipOrderPayload): Promise<AdminOrderDetail> {
    const res = await (api.post as any)("/admin/orders/{id}/ship", {
      params: { id },
      ...(payload !== undefined ? { body: payload } : {}),
    });
    return res.data;
  },

  async deliverOrder(id: string): Promise<AdminOrderDetail> {
    const res = await api.post("/admin/orders/{id}/deliver", {
      params: { id },
    });
    return res.data;
  },

  async bulkDispatch(
    ids: string[],
    targetStatus: "SHIPPING" | "DELIVERED"
  ): Promise<void> {
    for (const id of ids) {
      if (targetStatus === "SHIPPING") {
        await this.shipOrder(id);
      } else {
        await this.deliverOrder(id);
      }
    }
  },
};
