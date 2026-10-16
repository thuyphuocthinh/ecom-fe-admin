import { describe, it, expect, beforeEach } from "vitest";
import {
  inventoryService,
  INITIAL_INVENTORY_ITEMS,
} from "./inventory.service";

describe("inventoryService", () => {
  beforeEach(() => {
    inventoryService.resetState();
  });

  it("returns all inventory items by default", async () => {
    const items = await inventoryService.getInventory();
    expect(items.length).toBe(INITIAL_INVENTORY_ITEMS.length);
  });

  it("filters out of stock items when status is 'OUT'", async () => {
    const outItems = await inventoryService.getInventory({ status: "OUT" });
    expect(outItems.length).toBeGreaterThan(0);
    expect(outItems.every((item) => item.available === 0)).toBe(true);
  });

  it("filters low stock items when status is 'LOW'", async () => {
    const lowItems = await inventoryService.getInventory({ status: "LOW" });
    expect(lowItems.length).toBeGreaterThan(0);
    expect(
      lowItems.every((item) => item.available > 0 && item.available <= 10)
    ).toBe(true);
  });

  it("filters items by SKU code or product name query", async () => {
    const itemsByCode = await inventoryService.getInventory({ query: "OXF" });
    expect(itemsByCode.every((i) => i.skuCode.includes("OXF"))).toBe(true);

    const itemsByName = await inventoryService.getInventory({ query: "denim" });
    expect(itemsByName.every((i) => i.productName.toLowerCase().includes("denim"))).toBe(true);
  });

  it("computes accurate inventory statistics", async () => {
    const stats = await inventoryService.getInventoryStats();
    expect(stats.totalSkus).toBe(INITIAL_INVENTORY_ITEMS.length);
    expect(stats.totalStock).toBe(
      INITIAL_INVENTORY_ITEMS.reduce((sum, item) => sum + item.totalStock, 0)
    );
    expect(stats.outOfStockCount).toBe(
      INITIAL_INVENTORY_ITEMS.filter((i) => i.available === 0).length
    );
    expect(stats.lowStockCount).toBe(
      INITIAL_INVENTORY_ITEMS.filter((i) => i.available > 0 && i.available <= 10).length
    );
  });

  it("adjusts stock successfully and updates available count", async () => {
    const updated = await inventoryService.adjustStock("sku-001", 50);
    expect(updated.totalStock).toBe(50);
    expect(updated.available).toBe(50 - updated.reserved);

    const freshList = await inventoryService.getInventory({ query: "OXF-M" });
    expect(freshList[0].totalStock).toBe(50);
  });

  it("throws error when totalStock is less than reserved", async () => {
    await expect(inventoryService.adjustStock("sku-001", 1)).rejects.toThrow(
      "Đang giữ chỗ"
    );
  });

  it("throws error when SKU is not found", async () => {
    await expect(inventoryService.adjustStock("non-existent-sku", 100)).rejects.toThrow(
      "Không tìm thấy biến thể SKU."
    );
  });
});
