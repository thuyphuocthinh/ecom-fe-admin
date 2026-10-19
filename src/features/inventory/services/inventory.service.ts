import { api, toPagedList, type PagedList } from "@/libs/api";
import type {
  InventoryItem,
  InventoryStats,
  InventoryFilterParams,
} from "../types/inventory.types";

export const LOW_STOCK_THRESHOLD = 10;

export const inventoryService = {
  /**
   * Fetch inventory items with optional status, pagination, and text search filtering.
   */
  async getInventory(
    filters: InventoryFilterParams = {},
  ): Promise<PagedList<InventoryItem>> {
    const res = await api.get("/admin/inventory", {
      query: {
        page: filters.page,
        limit: filters.limit,
        status: filters.status || undefined,
        q: filters.query || undefined,
      },
    });
    return toPagedList(res, filters);
  },

  /**
   * Fetch overall inventory statistics and status distribution counts.
   */
  async getInventoryStats(): Promise<InventoryStats> {
    const res = await api.get("/admin/inventory/stats");
    return res.data;
  },

  /**
   * Adjust total physical stock for an SKU. Fails if totalStock is less than current reserved count.
   */
  async adjustStock(skuId: string, totalStock: number): Promise<InventoryItem> {
    const res = await api.patch("/admin/inventory/{skuId}", {
      params: { skuId },
      body: { totalStock },
    });
    return res.data;
  },
};
