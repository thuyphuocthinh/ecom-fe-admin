import { describe, it, expect, vi, beforeEach } from "vitest";
import { api, ApiError } from "@/libs/api";
import { inventoryService } from "./inventory.service";
import type { InventoryItem, InventoryStats } from "../types/inventory.types";

describe("inventoryService (Pure API)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  const mockItem: InventoryItem = {
    id: "sku-001",
    skuCode: "OXF-M",
    productId: "prod-001",
    productName: "Áo sơ mi Oxford Classic Fit",
    totalStock: 35,
    reserved: 3,
    available: 32,
    price: 350000,
  };

  const mockStats: InventoryStats = {
    totalSkus: 12,
    totalStock: 226,
    lowStockCount: 4,
    outOfStockCount: 2,
  };

  it("getInventory: calls GET /admin/inventory without params by default", async () => {
    const getSpy = vi.spyOn(api, "get").mockResolvedValueOnce({
      data: [mockItem],
      meta: { page: 1, limit: 10, total: 25, totalPages: 3, hasMore: true },
      replayed: false,
    });

    const result = await inventoryService.getInventory();

    expect(getSpy).toHaveBeenCalledWith("/admin/inventory", {
      query: {
        page: undefined,
        limit: undefined,
        status: undefined,
        q: undefined,
      },
    });
    expect(result).toEqual({
      items: [mockItem],
      page: 1,
      limit: 10,
      total: 25,
      totalPages: 3,
    });
  });

  it("getInventory: passes mapped filters to GET /admin/inventory", async () => {
    const getSpy = vi.spyOn(api, "get").mockResolvedValueOnce({
      data: [mockItem],
      meta: { page: 1, limit: 10, total: 25, totalPages: 3, hasMore: true },
      replayed: false,
    });

    const result = await inventoryService.getInventory({
      status: "LOW",
      query: "OXF",
    });

    expect(getSpy).toHaveBeenCalledWith("/admin/inventory", {
      query: {
        page: undefined,
        limit: undefined,
        status: "LOW",
        q: "OXF",
      },
    });
    expect(result).toEqual({
      items: [mockItem],
      page: 1,
      limit: 10,
      total: 25,
      totalPages: 3,
    });
  });

  it("getInventory: ignores empty status filter", async () => {
    const getSpy = vi.spyOn(api, "get").mockResolvedValueOnce({
      data: [mockItem],
      meta: { page: 1, limit: 10, total: 25, totalPages: 3, hasMore: true },
      replayed: false,
    });

    await inventoryService.getInventory({ status: "" });

    expect(getSpy).toHaveBeenCalledWith("/admin/inventory", {
      query: {
        page: undefined,
        limit: undefined,
        status: undefined,
        q: undefined,
      },
    });
  });

  it("getInventoryStats: calls GET /admin/inventory/stats", async () => {
    const getSpy = vi.spyOn(api, "get").mockResolvedValueOnce({
      data: mockStats,
      replayed: false,
    });

    const result = await inventoryService.getInventoryStats();

    expect(getSpy).toHaveBeenCalledWith("/admin/inventory/stats");
    expect(result).toEqual(mockStats);
  });

  it("adjustStock: calls PATCH /admin/inventory/{skuId} with correct body and params", async () => {
    const updatedItem = { ...mockItem, totalStock: 50, available: 47 };
    const patchSpy = vi.spyOn(api, "patch").mockResolvedValueOnce({
      data: updatedItem,
      replayed: false,
    });

    const result = await inventoryService.adjustStock("sku-001", 50);

    expect(patchSpy).toHaveBeenCalledWith("/admin/inventory/{skuId}", {
      params: { skuId: "sku-001" },
      body: { totalStock: 50 },
    });
    expect(result).toEqual(updatedItem);
  });

  it("adjustStock: propagates INV-011 error when stock is less than reserved", async () => {
    vi.spyOn(api, "patch").mockRejectedValueOnce(
      new ApiError({
        status: 400,
        code: "INV-011",
        message: "Total stock cannot be less than currently reserved quantity",
      })
    );

    await expect(inventoryService.adjustStock("sku-001", 2)).rejects.toThrow(
      ApiError
    );
  });

  it("adjustStock: propagates INV-010 error when SKU is not found", async () => {
    vi.spyOn(api, "patch").mockRejectedValueOnce(
      new ApiError({
        status: 404,
        code: "INV-010",
        message: "SKU not found",
      })
    );

    await expect(
      inventoryService.adjustStock("non-existent-sku", 100)
    ).rejects.toThrow(ApiError);
  });
});
