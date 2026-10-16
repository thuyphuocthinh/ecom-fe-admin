import type {
  InventoryItem,
  InventoryStats,
  InventoryFilterParams,
} from "../types/inventory.types";

export const LOW_STOCK_THRESHOLD = 10;

export const INITIAL_INVENTORY_ITEMS: InventoryItem[] = [
  {
    id: "sku-001",
    skuCode: "OXF-M",
    productId: "prod-001",
    productName: "Áo sơ mi Oxford Classic Fit",
    totalStock: 35,
    reserved: 3,
    available: 32,
    price: 350000,
  },
  {
    id: "sku-002",
    skuCode: "OXF-L",
    productId: "prod-001",
    productName: "Áo sơ mi Oxford Classic Fit",
    totalStock: 28,
    reserved: 1,
    available: 27,
    price: 350000,
  },
  {
    id: "sku-003",
    skuCode: "OXF-XL",
    productId: "prod-001",
    productName: "Áo sơ mi Oxford Classic Fit",
    totalStock: 6,
    reserved: 2,
    available: 4, // LOW STOCK
    price: 350000,
  },
  {
    id: "sku-004",
    skuCode: "SLK-S",
    productId: "prod-002",
    productName: "Áo sơ mi lụa trơn",
    totalStock: 12,
    reserved: 2,
    available: 10, // LOW STOCK (<= 10)
    price: 420000,
  },
  {
    id: "sku-005",
    skuCode: "SLK-M",
    productId: "prod-002",
    productName: "Áo sơ mi lụa trơn",
    totalStock: 2,
    reserved: 2,
    available: 0, // OUT OF STOCK
    price: 420000,
  },
  {
    id: "sku-006",
    skuCode: "JNS-29",
    productId: "prod-004",
    productName: "Quần denim slim selvedge",
    totalStock: 18,
    reserved: 0,
    available: 18,
    price: 650000,
  },
  {
    id: "sku-007",
    skuCode: "JNS-30",
    productId: "prod-004",
    productName: "Quần denim slim selvedge",
    totalStock: 8,
    reserved: 1,
    available: 7, // LOW STOCK
    price: 650000,
  },
  {
    id: "sku-008",
    skuCode: "JNS-32",
    productId: "prod-004",
    productName: "Quần denim slim selvedge",
    totalStock: 1,
    reserved: 1,
    available: 0, // OUT OF STOCK
    price: 650000,
  },
  {
    id: "sku-009",
    skuCode: "TEE-S",
    productId: "prod-006",
    productName: "Áo thun cotton basic",
    totalStock: 50,
    reserved: 5,
    available: 45,
    price: 190000,
  },
  {
    id: "sku-010",
    skuCode: "TEE-M",
    productId: "prod-006",
    productName: "Áo thun cotton basic",
    totalStock: 42,
    reserved: 4,
    available: 38,
    price: 190000,
  },
  {
    id: "sku-011",
    skuCode: "SNK-40",
    productId: "prod-022",
    productName: "Sneaker da trắng tối giản",
    totalStock: 15,
    reserved: 2,
    available: 13,
    price: 890000,
  },
  {
    id: "sku-012",
    skuCode: "SNK-41",
    productId: "prod-022",
    productName: "Sneaker da trắng tối giản",
    totalStock: 5,
    reserved: 0,
    available: 5, // LOW STOCK
    price: 890000,
  },
];

let fallbackInventory: InventoryItem[] = [...INITIAL_INVENTORY_ITEMS];

export const inventoryService = {
  /**
   * Fetch inventory items with optional status and text search filtering.
   */
  async getInventory(filters: InventoryFilterParams = {}): Promise<InventoryItem[]> {
    let result = [...fallbackInventory];

    if (filters.status) {
      if (filters.status === "OUT") {
        result = result.filter((item) => item.available === 0);
      } else if (filters.status === "LOW") {
        result = result.filter(
          (item) => item.available > 0 && item.available <= LOW_STOCK_THRESHOLD
        );
      }
    }

    if (filters.query) {
      const q = filters.query.toLowerCase().trim();
      result = result.filter(
        (item) =>
          item.skuCode.toLowerCase().includes(q) ||
          item.productName.toLowerCase().includes(q)
      );
    }

    return result;
  },

  /**
   * Compute inventory overall KPIs and status distribution counts.
   */
  async getInventoryStats(): Promise<InventoryStats> {
    const all = fallbackInventory;
    const totalSkus = all.length;
    const totalStock = all.reduce((sum, item) => sum + item.totalStock, 0);
    const outOfStockCount = all.filter((item) => item.available === 0).length;
    const lowStockCount = all.filter(
      (item) => item.available > 0 && item.available <= LOW_STOCK_THRESHOLD
    ).length;

    return {
      totalSkus,
      totalStock,
      lowStockCount,
      outOfStockCount,
    };
  },

  /**
   * Adjust total stock for an SKU. Fails if totalStock is less than current reserved count.
   */
  async adjustStock(skuId: string, totalStock: number): Promise<InventoryItem> {
    const item = fallbackInventory.find((x) => x.id === skuId);
    if (!item) {
      throw new Error("Không tìm thấy biến thể SKU.");
    }

    if (totalStock < item.reserved) {
      throw new Error(
        `Đang giữ chỗ ${item.reserved} sản phẩm nên tồn kho không thể thấp hơn số này.`
      );
    }

    item.totalStock = totalStock;
    item.available = item.totalStock - item.reserved;

    return { ...item };
  },

  /**
   * Helper to reset in-memory state for testing.
   */
  resetState(): void {
    fallbackInventory = [...INITIAL_INVENTORY_ITEMS];
  },
};
