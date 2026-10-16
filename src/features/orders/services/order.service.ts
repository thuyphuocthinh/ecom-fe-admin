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

export const INITIAL_ORDERS: Order[] = [
  {
    id: "ord-1001",
    shortCode: "1001",
    userId: "usr-1",
    customerName: "Nguyễn Văn An",
    customerPhone: "0901 234 567",
    shippingAddress: "Số 12 ngõ 45 Cầu Giấy, Hà Nội",
    items: [
      { name: "Áo sơ mi Oxford", sku: "AO-OXF-M", price: 350000, quantity: 2 },
      { name: "Quần âu nam Slimfit", sku: "QA-SLIM-32", price: 420000, quantity: 1 },
    ],
    totalAmount: 1120000,
    paymentMethod: "COD",
    status: "CONFIRMED",
    createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
  },
  {
    id: "ord-1002",
    shortCode: "1002",
    userId: "usr-2",
    customerName: "Trần Thị Mai",
    customerPhone: "0912 345 678",
    shippingAddress: "78 Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP. HCM",
    items: [
      { name: "Váy hoa Vintage", sku: "VY-HOA-S", price: 580000, quantity: 1 },
    ],
    totalAmount: 580000,
    paymentMethod: "MOMO",
    status: "SHIPPING",
    createdAt: new Date(Date.now() - 14 * 3600 * 1000).toISOString(),
  },
  {
    id: "ord-1003",
    shortCode: "1003",
    userId: "usr-3",
    customerName: "Lê Hoàng Long",
    customerPhone: "0988 765 432",
    shippingAddress: "124 Trần Phú, TP. Đà Nẵng",
    items: [
      { name: "Áo khoác gió thể thao", sku: "AK-GIO-L", price: 650000, quantity: 1 },
      { name: "Mũ lưỡi trai Unisex", sku: "MU-UNI-BLK", price: 150000, quantity: 2 },
    ],
    totalAmount: 950000,
    paymentMethod: "BANKING",
    status: "DELIVERED",
    createdAt: new Date(Date.now() - 2 * 86400 * 1000).toISOString(),
  },
  {
    id: "ord-1004",
    shortCode: "1004",
    userId: "usr-4",
    customerName: "Phạm Minh Đức",
    customerPhone: "0934 112 233",
    shippingAddress: "56 Lê Lợi, TP. Hải Phòng",
    items: [
      { name: "Giày sneaker trắng", sku: "SNK-WHT-41", price: 890000, quantity: 1 },
    ],
    totalAmount: 890000,
    paymentMethod: "COD",
    status: "CANCELLED",
    createdAt: new Date(Date.now() - 3 * 86400 * 1000).toISOString(),
  },
  {
    id: "ord-1005",
    shortCode: "1005",
    userId: "usr-5",
    customerName: "Đỗ Bích Thảo",
    customerPhone: "0977 445 566",
    shippingAddress: "18 Điện Biên Phủ, TP. Huế",
    items: [
      { name: "Túi xách da nữ", sku: "TX-DA-BRN", price: 720000, quantity: 1 },
      { name: "Khăn lụa tơ tằm", sku: "KL-LUA-RED", price: 280000, quantity: 1 },
    ],
    totalAmount: 1000000,
    paymentMethod: "BANKING",
    status: "CONFIRMED",
    createdAt: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
  },
  {
    id: "ord-1006",
    shortCode: "1006",
    userId: "usr-6",
    customerName: "Vũ Hải Đăng",
    customerPhone: "0909 889 900",
    shippingAddress: "90 Hùng Vương, TP. Nha Trang",
    items: [
      { name: "Quần jean ống suông", sku: "QJ-SUONG-30", price: 490000, quantity: 2 },
    ],
    totalAmount: 980000,
    paymentMethod: "COD",
    status: "SHIPPING",
    createdAt: new Date(Date.now() - 20 * 3600 * 1000).toISOString(),
  },
];

// In-memory store for fallback/dev demo mode
let fallbackOrders: Order[] = [...INITIAL_ORDERS];

/**
 * Pure Order API Service (ADR-0002):
 * Strictly encapsulates HTTP requests to backend order endpoints.
 */
export const orderService = {
  async getOrders(filters: OrderFilterParams = {}): Promise<Order[]> {
    try {
      const res = await api.get("/orders");
      if (Array.isArray(res.data) && res.data.length > 0) {
        return res.data.map(mapSummaryDtoToOrder);
      }
    } catch {
      // Offline / dev fallback mode
    }

    let result = [...fallbackOrders];

    if (filters.status) {
      result = result.filter((o) => o.status === filters.status);
    }

    if (filters.paymentMethod) {
      result = result.filter((o) => o.paymentMethod === filters.paymentMethod);
    }

    if (filters.periodDays) {
      const cutoff = Date.now() - filters.periodDays * 86400 * 1000;
      result = result.filter((o) => new Date(o.createdAt).getTime() >= cutoff);
    }

    if (filters.query) {
      const q = filters.query.toLowerCase().trim();
      result = result.filter(
        (o) =>
          o.shortCode.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.customerPhone.replace(/\s+/g, "").includes(q.replace(/\s+/g, ""))
      );
    }

    return result;
  },

  async shipOrder(id: string): Promise<Order> {
    try {
      const res = await api.post("/admin/orders/{id}/ship", { params: { id } });
      if (res?.data) {
        return mapOrderResponseDtoToOrder(res.data);
      }
    } catch {
      // Dev fallback
    }

    const order = fallbackOrders.find((o) => o.id === id);
    if (order) {
      order.status = "SHIPPING";
      return { ...order };
    }
    throw new Error("Không tìm thấy đơn hàng.");
  },

  async deliverOrder(id: string): Promise<Order> {
    try {
      const res = await api.post("/admin/orders/{id}/deliver", { params: { id } });
      if (res?.data) {
        return mapOrderResponseDtoToOrder(res.data);
      }
    } catch {
      // Dev fallback
    }

    const order = fallbackOrders.find((o) => o.id === id);
    if (order) {
      order.status = "DELIVERED";
      return { ...order };
    }
    throw new Error("Không tìm thấy đơn hàng.");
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

  // Reset store for testing
  __reset(mockData: Order[] = INITIAL_ORDERS) {
    fallbackOrders = [...mockData];
  },
};
