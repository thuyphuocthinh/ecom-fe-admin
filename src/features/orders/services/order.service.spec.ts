import { describe, it, expect, vi, beforeEach } from "vitest";
import { api, ApiError } from "@/libs/api";
import { orderService } from "./order.service";
import type { Order } from "../types/order.types";

describe("orderService (Pure Admin API)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  const mockOrder: Order = {
    id: "ord-1001",
    shortCode: "1001",
    userId: "usr-001",
    customerName: "Nguyễn Văn An",
    customerPhone: "0901234567",
    shippingAddress: "Số 12 ngõ 45 Cầu Giấy, Hà Nội",
    items: [
      {
        sku: "OXF-M",
        name: "Áo sơ mi Oxford",
        price: 350000,
        quantity: 2,
      },
    ],
    totalAmount: 700000,
    paymentMethod: "COD",
    status: "CONFIRMED",
    createdAt: "2026-10-18T10:00:00.000Z",
  };

  it("getOrders: calls GET /admin/orders without params by default", async () => {
    const getSpy = vi.spyOn(api, "get").mockResolvedValueOnce({
      data: [mockOrder],
      meta: { page: 1, limit: 10, total: 25, totalPages: 3, hasMore: true },
      replayed: false,
    });

    const result = await orderService.getOrders();

    expect(getSpy).toHaveBeenCalledWith("/admin/orders", {
      query: {
        page: undefined,
        limit: undefined,
        status: undefined,
        paymentMethod: undefined,
        createdFrom: undefined,
        q: undefined,
      },
    });
    expect(result).toEqual({
      items: [mockOrder],
      page: 1,
      limit: 10,
      total: 25,
      totalPages: 3,
    });
  });

  it("getOrders: maps filters and periodDays correctly", async () => {
    const getSpy = vi.spyOn(api, "get").mockResolvedValueOnce({
      data: [mockOrder],
      meta: { page: 1, limit: 10, total: 25, totalPages: 3, hasMore: true },
      replayed: false,
    });

    await orderService.getOrders({
      status: "CONFIRMED",
      paymentMethod: "COD",
      query: "An",
      periodDays: 7,
      page: 1,
      limit: 20,
    });

    expect(getSpy).toHaveBeenCalledWith(
      "/admin/orders",
      expect.objectContaining({
        query: expect.objectContaining({
          status: "CONFIRMED",
          paymentMethod: "COD",
          q: "An",
          page: 1,
          limit: 20,
          createdFrom: expect.any(String),
        }),
      })
    );
  });

  it("getOrderCounts: calls GET /admin/orders/counts", async () => {
    const countsMap = {
      "": 10,
      CONFIRMED: 4,
      SHIPPING: 3,
      DELIVERED: 2,
      CANCELLED: 1,
    };

    const getSpy = vi.spyOn(api, "get").mockResolvedValueOnce({
      data: countsMap,
      replayed: false,
    });

    const result = await orderService.getOrderCounts();

    expect(getSpy).toHaveBeenCalledWith("/admin/orders/counts");
    expect(result).toEqual(countsMap);
  });

  it("getOrderDetail: calls GET /admin/orders/{id}", async () => {
    const getSpy = vi.spyOn(api, "get").mockResolvedValueOnce({
      data: mockOrder,
      replayed: false,
    });

    const result = await orderService.getOrderDetail("ord-1001");

    expect(getSpy).toHaveBeenCalledWith("/admin/orders/{id}", {
      params: { id: "ord-1001" },
    });
    expect(result).toEqual(mockOrder);
  });

  it("cancelOrder: calls POST /admin/orders/{id}/cancel with reason", async () => {
    const cancelledOrder = { ...mockOrder, status: "CANCELLED" as const };
    const postSpy = vi.spyOn(api, "post").mockResolvedValueOnce({
      data: cancelledOrder,
      replayed: false,
    });

    const result = await orderService.cancelOrder("ord-1001", "Khách yêu cầu hủy");

    expect(postSpy).toHaveBeenCalledWith("/admin/orders/{id}/cancel", {
      params: { id: "ord-1001" },
      body: { reason: "Khách yêu cầu hủy" },
    });
    expect(result).toEqual(cancelledOrder);
  });

  it("shipOrder: calls POST /admin/orders/{id}/ship", async () => {
    const shippingOrder = { ...mockOrder, status: "SHIPPING" as const };
    const postSpy = vi.spyOn(api, "post").mockResolvedValueOnce({
      data: shippingOrder,
      replayed: false,
    });

    const result = await orderService.shipOrder("ord-1001");

    expect(postSpy).toHaveBeenCalledWith("/admin/orders/{id}/ship", {
      params: { id: "ord-1001" },
    });
    expect(result).toEqual(shippingOrder);
  });

  it("deliverOrder: calls POST /admin/orders/{id}/deliver", async () => {
    const deliveredOrder = { ...mockOrder, status: "DELIVERED" as const };
    const postSpy = vi.spyOn(api, "post").mockResolvedValueOnce({
      data: deliveredOrder,
      replayed: false,
    });

    const result = await orderService.deliverOrder("ord-1001");

    expect(postSpy).toHaveBeenCalledWith("/admin/orders/{id}/deliver", {
      params: { id: "ord-1001" },
    });
    expect(result).toEqual(deliveredOrder);
  });

  it("bulkDispatch: dispatches multiple orders sequentially", async () => {
    const postSpy = vi.spyOn(api, "post").mockResolvedValue({
      data: mockOrder,
      replayed: false,
    });

    await orderService.bulkDispatch(["ord-1", "ord-2"], "SHIPPING");

    expect(postSpy).toHaveBeenCalledTimes(2);
    expect(postSpy).toHaveBeenNthCalledWith(1, "/admin/orders/{id}/ship", {
      params: { id: "ord-1" },
    });
    expect(postSpy).toHaveBeenNthCalledWith(2, "/admin/orders/{id}/ship", {
      params: { id: "ord-2" },
    });
  });

  it("propagates ApiError on failed request", async () => {
    vi.spyOn(api, "post").mockRejectedValueOnce(
      new ApiError({
        status: 409,
        code: "ORD-006",
        message: "Order is not in valid status for transition",
      })
    );

    await expect(orderService.shipOrder("ord-1001")).rejects.toThrow(ApiError);
  });
});
