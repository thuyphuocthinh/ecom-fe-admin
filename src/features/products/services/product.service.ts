import { apiClient, isMockMode } from "@/libs/apiClient";
import type {
  Product,
  Sku,
  ProductStatus,
  CategoryOption,
  ProductFilterParams,
  ProductFormData,
  SkuFormData,
} from "../types/product.types";

const INITIAL_CATEGORIES: CategoryOption[] = [
  { id: "cat-ao", name: "Áo thời trang", parentId: null },
  { id: "cat-somi", name: "Áo sơ mi", parentId: "cat-ao" },
  { id: "cat-thun", name: "Áo thun", parentId: "cat-ao" },
  { id: "cat-quan", name: "Quần nam nữ", parentId: null },
  { id: "cat-jeans", name: "Quần Jeans", parentId: "cat-quan" },
  { id: "cat-tay", name: "Quần Tây âu", parentId: "cat-quan" },
  { id: "cat-dam", name: "Váy & Đầm", parentId: null },
  { id: "cat-giay", name: "Giày & Dép", parentId: null },
  { id: "cat-phukien", name: "Phụ kiện", parentId: null },
];

const INITIAL_PRODUCTS: Product[] = [
  {
    id: "prod-1",
    name: "Áo sơ mi Oxford Classic Fit",
    categoryId: "cat-somi",
    categoryName: "Áo sơ mi",
    thumbnail: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=120&auto=format&fit=crop&q=80",
    description: "Chất liệu cotton Oxford dày dặn, đứng phom, thấm hút mồ hôi tốt. Phù hợp công sở và dạo phố.",
    status: "PUBLISHED",
    createdAt: "2026-10-10T08:30:00.000Z",
    skus: [
      { id: "sku-101", skuCode: "OXF-WHT-M", price: 350000, compareAtPrice: 450000, barcode: "893500101", totalStock: 45, reserved: 2 },
      { id: "sku-102", skuCode: "OXF-WHT-L", price: 350000, compareAtPrice: 450000, barcode: "893500102", totalStock: 30, reserved: 0 },
      { id: "sku-103", skuCode: "OXF-BLU-M", price: 370000, compareAtPrice: 480000, barcode: "893500103", totalStock: 25, reserved: 3 },
    ],
  },
  {
    id: "prod-2",
    name: "Quần denim slim selvedge",
    categoryId: "cat-jeans",
    categoryName: "Quần Jeans",
    thumbnail: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=120&auto=format&fit=crop&q=80",
    description: "Vải denim dệt thoi selvedge bền bỉ, đường may chỉ vàng cổ điển, giữ form cực tốt.",
    status: "PUBLISHED",
    createdAt: "2026-10-11T10:15:00.000Z",
    skus: [
      { id: "sku-201", skuCode: "JNS-SLIM-30", price: 650000, compareAtPrice: 800000, barcode: "893500201", totalStock: 20, reserved: 1 },
      { id: "sku-202", skuCode: "JNS-SLIM-31", price: 650000, compareAtPrice: 800000, barcode: "893500202", totalStock: 18, reserved: 0 },
      { id: "sku-203", skuCode: "JNS-SLIM-32", price: 680000, compareAtPrice: 850000, barcode: "893500203", totalStock: 12, reserved: 2 },
    ],
  },
  {
    id: "prod-3",
    name: "Áo thun Cotton Compact Premium",
    categoryId: "cat-thun",
    categoryName: "Áo thun",
    thumbnail: "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=120&auto=format&fit=crop&q=80",
    description: "Sợi compact 100% chải kỹ, mềm mịn, không xù lông sau nhiều lần giặt.",
    status: "PUBLISHED",
    createdAt: "2026-10-12T14:20:00.000Z",
    skus: [
      { id: "sku-301", skuCode: "TSH-BLK-M", price: 190000, compareAtPrice: 250000, barcode: "893500301", totalStock: 80, reserved: 5 },
      { id: "sku-302", skuCode: "TSH-BLK-L", price: 190000, compareAtPrice: 250000, barcode: "893500302", totalStock: 65, reserved: 4 },
      { id: "sku-303", skuCode: "TSH-WHT-M", price: 190000, compareAtPrice: 250000, barcode: "893500303", totalStock: 70, reserved: 2 },
    ],
  },
  {
    id: "prod-4",
    name: "Đầm maxi họa tiết hoa nhí",
    categoryId: "cat-dam",
    categoryName: "Váy & Đầm",
    thumbnail: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=120&auto=format&fit=crop&q=80",
    description: "Thiết kế nữ tính, thướt tha, chất voan tơ 2 lớp kín đáo và thoáng mát.",
    status: "DRAFT",
    createdAt: "2026-10-13T09:00:00.000Z",
    skus: [
      { id: "sku-401", skuCode: "DRS-MAXI-S", price: 520000, compareAtPrice: 650000, barcode: "893500401", totalStock: 15, reserved: 0 },
      { id: "sku-402", skuCode: "DRS-MAXI-M", price: 520000, compareAtPrice: 650000, barcode: "893500402", totalStock: 22, reserved: 0 },
    ],
  },
  {
    id: "prod-5",
    name: "Sneaker da trắng tối giản",
    categoryId: "cat-giay",
    categoryName: "Giày & Dép",
    thumbnail: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=120&auto=format&fit=crop&q=80",
    description: "Chất liệu da Nappa dập nổi nhẹ, đế cao su đúc nguyên khối êm ái.",
    status: "PUBLISHED",
    createdAt: "2026-10-14T11:45:00.000Z",
    skus: [
      { id: "sku-501", skuCode: "SNK-WHT-40", price: 890000, compareAtPrice: 1100000, barcode: "893500501", totalStock: 14, reserved: 1 },
      { id: "sku-502", skuCode: "SNK-WHT-41", price: 890000, compareAtPrice: 1100000, barcode: "893500502", totalStock: 16, reserved: 2 },
      { id: "sku-503", skuCode: "SNK-WHT-42", price: 890000, compareAtPrice: 1100000, barcode: "893500503", totalStock: 8, reserved: 0 },
    ],
  },
  {
    id: "prod-6",
    name: "Thắt lưng da bò nguyên tấm",
    categoryId: "cat-phukien",
    categoryName: "Phụ kiện",
    thumbnail: "https://images.unsplash.com/photo-1624222247344-550fb60583dc?w=120&auto=format&fit=crop&q=80",
    description: "Khóa hợp kim chống gỉ, bảo hành da 2 năm không bong tróc.",
    status: "ARCHIVED",
    createdAt: "2026-09-28T16:00:00.000Z",
    skus: [
      { id: "sku-601", skuCode: "BLT-BRN-110", price: 290000, compareAtPrice: 350000, barcode: "893500601", totalStock: 5, reserved: 0 },
    ],
  },
  {
    id: "prod-7",
    name: "Quần tây xếp ly dáng Relaxed",
    categoryId: "cat-tay",
    categoryName: "Quần Tây âu",
    thumbnail: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=120&auto=format&fit=crop&q=80",
    description: "Form quần rộng rãi chuẩn phong cách Hàn Quốc, vải tuyết mưa cao cấp chống nhăn.",
    status: "DRAFT",
    createdAt: "2026-10-15T15:30:00.000Z",
    skus: [],
  },
];

// In-memory store
let productsStore: Product[] = JSON.parse(JSON.stringify(INITIAL_PRODUCTS));
let categoriesStore: CategoryOption[] = JSON.parse(JSON.stringify(INITIAL_CATEGORIES));

export const productService = {
  getCategories(): CategoryOption[] {
    return categoriesStore;
  },

  getCategoryName(id: string): string {
    return categoriesStore.find((c) => c.id === id)?.name || "Chưa phân loại";
  },

  async getProducts(filters: ProductFilterParams = {}): Promise<Product[]> {
    if (!isMockMode()) {
      try {
        const query: Record<string, string | number | undefined> = {};
        if (filters.status) query.status = filters.status;
        if (filters.categoryId) query.categoryId = filters.categoryId;
        if (filters.query) query.search = filters.query;

        const res = await apiClient.get<unknown>("/admin/catalog/products", { query });
        if (Array.isArray(res)) return res as Product[];
        if (res && typeof res === "object" && "items" in res && Array.isArray((res as { items: unknown[] }).items)) {
          return (res as { items: Product[] }).items;
        }
      } catch {
        // Fallback to local store
      }
    }

    let result = [...productsStore];

    if (filters.status) {
      result = result.filter((p) => p.status === filters.status);
    }

    if (filters.categoryId) {
      result = result.filter((p) => p.categoryId === filters.categoryId);
    }

    if (filters.query) {
      const q = filters.query.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.skus.some((s) => s.skuCode.toLowerCase().includes(q))
      );
    }

    return result;
  },

  getProduct(id: string): Product | undefined {
    return productsStore.find((p) => p.id === id);
  },

  async createProduct(data: ProductFormData): Promise<Product> {
    if (!isMockMode()) {
      try {
        const res = await apiClient.post<Product>("/admin/catalog/products", data);
        productsStore = [res, ...productsStore];
        return res;
      } catch {
        // Fallback to local store
      }
    }

    const categoryName = this.getCategoryName(data.categoryId);
    const skus: Sku[] = [];

    if (data.skuCode && data.price) {
      skus.push({
        id: `sku-${Date.now()}`,
        skuCode: data.skuCode.trim().toUpperCase(),
        price: data.price,
        compareAtPrice: data.compareAtPrice || null,
        barcode: null,
        totalStock: data.totalStock || 0,
        reserved: 0,
      });
    }

    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      name: data.name.trim(),
      categoryId: data.categoryId,
      categoryName,
      thumbnail: data.thumbnail?.trim() || undefined,
      description: data.description?.trim() || undefined,
      status: "DRAFT",
      createdAt: new Date().toISOString(),
      skus,
    };

    productsStore = [newProduct, ...productsStore];
    return newProduct;
  },

  async updateProduct(id: string, data: Partial<ProductFormData>): Promise<Product> {
    if (!isMockMode()) {
      try {
        const res = await apiClient.patch<Product>(`/admin/catalog/products/${id}`, data);
        const idx = productsStore.findIndex((p) => p.id === id);
        if (idx !== -1) productsStore[idx] = res;
        return res;
      } catch {
        // Fallback
      }
    }

    const idx = productsStore.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error("Không tìm thấy sản phẩm");

    const current = productsStore[idx]!;
    const categoryName = data.categoryId
      ? this.getCategoryName(data.categoryId)
      : current.categoryName;

    const updated: Product = {
      ...current,
      name: data.name !== undefined ? data.name.trim() : current.name,
      categoryId: data.categoryId !== undefined ? data.categoryId : current.categoryId,
      categoryName,
      thumbnail: data.thumbnail !== undefined ? data.thumbnail.trim() || undefined : current.thumbnail,
      description: data.description !== undefined ? data.description.trim() || undefined : current.description,
    };

    productsStore[idx] = updated;
    return updated;
  },

  async setProductStatus(
    ids: string[],
    status: ProductStatus
  ): Promise<{ updatedCount: number; blockedCount: number }> {
    if (!isMockMode()) {
      try {
        let updatedCount = 0;
        let blockedCount = 0;
        for (const id of ids) {
          const p = productsStore.find((x) => x.id === id);
          if (status === "PUBLISHED" && (!p?.skus.length || !p.skus.some((s) => s.price > 0))) {
            blockedCount++;
            continue;
          }
          const endpoint =
            status === "PUBLISHED"
              ? `/admin/catalog/products/${id}/publish`
              : `/admin/catalog/products/${id}/unpublish`;
          await apiClient.patch(endpoint);
          updatedCount++;
        }
        return { updatedCount, blockedCount };
      } catch {
        // Fallback
      }
    }

    let updatedCount = 0;
    let blockedCount = 0;

    productsStore = productsStore.map((p) => {
      if (!ids.includes(p.id)) return p;

      // Rule: PUBLISHED requires at least one SKU with price
      if (status === "PUBLISHED" && (!p.skus.length || !p.skus.some((s) => s.price > 0))) {
        blockedCount++;
        return p;
      }

      updatedCount++;
      return { ...p, status };
    });

    return { updatedCount, blockedCount };
  },

  async addSku(productId: string, data: SkuFormData): Promise<Sku> {
    if (!isMockMode()) {
      try {
        const res = await apiClient.post<Sku>(`/admin/catalog/products/${productId}/skus`, data);
        const product = productsStore.find((p) => p.id === productId);
        product?.skus.push(res);
        return res;
      } catch {
        // Fallback
      }
    }

    const product = productsStore.find((p) => p.id === productId);
    if (!product) throw new Error("Không tìm thấy sản phẩm");

    const code = data.skuCode.trim().toUpperCase();
    const isExisted = productsStore.some((p) =>
      p.skus.some((s) => s.skuCode.toUpperCase() === code)
    );
    if (isExisted) {
      throw new Error(`Mã SKU "${code}" đã tồn tại trong hệ thống.`);
    }

    const newSku: Sku = {
      id: `sku-${Date.now()}`,
      skuCode: code,
      price: data.price,
      barcode: data.barcode?.trim() || null,
      totalStock: 0,
      reserved: 0,
    };

    product.skus.push(newSku);
    return newSku;
  },

  async updateSkuPrice(productId: string, skuId: string, price: number): Promise<Sku> {
    if (!isMockMode()) {
      try {
        const res = await apiClient.patch<Sku>(
          `/admin/catalog/products/${productId}/skus/${skuId}/price`,
          { price }
        );
        const product = productsStore.find((p) => p.id === productId);
        const sku = product?.skus.find((s) => s.id === skuId);
        if (sku) sku.price = price;
        return res;
      } catch {
        // Fallback
      }
    }

    const product = productsStore.find((p) => p.id === productId);
    if (!product) throw new Error("Không tìm thấy sản phẩm");

    const sku = product.skus.find((s) => s.id === skuId);
    if (!sku) throw new Error("Không tìm thấy biến thể SKU");

    sku.price = price;
    return sku;
  },

  async deleteSku(productId: string, skuId: string): Promise<void> {
    if (!isMockMode()) {
      try {
        await apiClient.delete(`/admin/catalog/products/${productId}/skus/${skuId}`);
      } catch {
        // Fallback
      }
    }

    const product = productsStore.find((p) => p.id === productId);
    if (!product) throw new Error("Không tìm thấy sản phẩm");

    product.skus = product.skus.filter((s) => s.id !== skuId);
  },

  /** Helper to reset store for tests */
  resetStore(): void {
    productsStore = JSON.parse(JSON.stringify(INITIAL_PRODUCTS));
    categoriesStore = JSON.parse(JSON.stringify(INITIAL_CATEGORIES));
  },
};
