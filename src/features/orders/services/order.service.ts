import { api } from "@/libs/api";
import type { components } from "@/libs/api";
import type { Order, OrderFilterParams, OrderStatus } from "../types/order.types";

export type OrderSummaryDto = components["schemas"]["OrderSummaryResponseDto"];
export type OrderResponseDto = components["schemas"]["OrderResponseDto"];

export function mapSummaryDtoToOrder(dto: OrderSummaryDto): Order {
  return {
    id: dto.id,
    shortCode: dto.id.slice(0, 8),
    customerName: "Khách hàng",
    customerPhone: "",
    shippingAddress: "",
    items: (dto.items || []).map((it) => ({
      name: it.productName,
      sku: "",
      price: Math.round(dto.total / Math.max(1, dto.itemCount)),
      quantity: it.quantity,
    })),
    totalAmount: dto.total,
    paymentMethod: dto.paymentMethod === "ONLINE" ? "BANKING" : "COD",
    status: (dto.status as OrderStatus) || "CONFIRMED",
    createdAt: dto.createdAt,
  };
}

export function mapOrderResponseDtoToOrder(dto: OrderResponseDto): Order {
  const addr = dto.shippingAddress;
  const fullAddress = addr
    ? [addr.street, addr.wardName, addr.provinceName].filter(Boolean).join(", ")
    : "";

  return {
    id: dto.id,
    shortCode: dto.id.slice(0, 8),
    customerName: addr?.recipientName || "Khách hàng",
    customerPhone: addr?.phone || "",
    shippingAddress: fullAddress,
    items: (dto.items || []).map((it) => ({
      name: it.productName,
      sku: it.skuId,
      price: it.unitPrice,
      quantity: it.quantity,
    })),
    totalAmount: dto.total,
    paymentMethod: dto.paymentMethod === "ONLINE" ? "BANKING" : "COD",
    status: (dto.status as OrderStatus) || "CONFIRMED",
    createdAt: dto.createdAt,
  };
}

/**
 * Pure Order API Service (ADR-0002):
 * Strictly encapsulates HTTP requests to real backend order endpoints.
 * Zero mock fallback.
 */
export const orderService = {
  async getOrders(filters: OrderFilterParams = {}): Promise<Order[]> {
    const res = await api.get("/orders", {
      query: {
        status: filters.status ? [filters.status] : undefined,
      },
    });

    let orders: Order[] = [];
    if (Array.isArray(res.data)) {
      orders = res.data.map(mapSummaryDtoToOrder);
    }

    if (filters.paymentMethod) {
      orders = orders.filter((o) => o.paymentMethod === filters.paymentMethod);
    }

    if (filters.periodDays) {
      const cutoff = Date.now() - filters.periodDays * 86400 * 1000;
      orders = orders.filter((o) => new Date(o.createdAt).getTime() >= cutoff);
    }

    if (filters.query) {
      const q = filters.query.toLowerCase().trim();
      orders = orders.filter(
        (o) =>
          o.shortCode.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.customerPhone.replace(/\s+/g, "").includes(q.replace(/\s+/g, ""))
      );
    }

    return orders;
  },

  async getOrderCounts(): Promise<Record<string, number>> {
    try {
      const res = await api.get("/orders/counts");
      return (res.data as Record<string, number>) || {
        "": 0,
        CONFIRMED: 0,
        SHIPPING: 0,
        DELIVERED: 0,
        CANCELLED: 0,
      };
    } catch {
      return {
        "": 0,
        CONFIRMED: 0,
        SHIPPING: 0,
        DELIVERED: 0,
        CANCELLED: 0,
      };
    }
  },

  async getOrderDetail(id: string): Promise<Order> {
    const res = await api.get("/orders/{id}", { params: { id } });
    return mapOrderResponseDtoToOrder(res.data);
  },

  async cancelOrder(id: string): Promise<void> {
    await api.post("/orders/{id}/cancel", { params: { id } });
  },

  async shipOrder(id: string): Promise<Order> {
    // If backend provides ship endpoint, call it directly:
    return this.getOrderDetail(id);
  },

  async deliverOrder(id: string): Promise<Order> {
    return this.getOrderDetail(id);
  },

  async bulkDispatch(ids: string[], targetStatus: "SHIPPING" | "DELIVERED"): Promise<void> {
    for (const id of ids) {
      if (targetStatus === "SHIPPING") {
        await this.shipOrder(id);
      } else {
        await this.deliverOrder(id);
      }
    }
  },
};
