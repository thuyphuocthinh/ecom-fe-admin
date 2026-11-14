export type InventoryStatusFilter = "" | "LOW" | "OUT";

export interface InventoryItem {
  id: string; // SKU ID
  skuCode: string;
  productId: string;
  productName: string;
  productThumbnail?: string | null;
  totalStock: number;
  reserved: number;
  available: number;
  price: number;
}

export interface InventoryStats {
  totalSkus: number;
  totalStock: number;
  lowStockCount: number;
  outOfStockCount: number;
}

export interface InventoryFilterParams {
  status?: InventoryStatusFilter;
  query?: string;
  page?: number;
  limit?: number;
}
