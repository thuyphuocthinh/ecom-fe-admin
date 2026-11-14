export type ProductStatus = "PUBLISHED" | "DRAFT" | "ARCHIVED";

/** One property of a SKU, e.g. name "Màu sắc" and value "Đỏ". The backend keeps them as { name: value }. */
export interface AttributePair {
  name: string;
  value: string;
}

export interface Sku {
  id: string;
  skuCode: string;
  price: number;
  compareAtPrice?: number | null;
  barcode?: string | null;
  imageUrl?: string | null;
  /** What tells this SKU from the others of its product, e.g. { "Màu sắc": "Đỏ", "Kích cỡ": "M" } */
  attributes: Record<string, string>;
}

export interface Product {
  id: string;
  name: string;
  categoryId: string;
  categoryName?: string;
  thumbnail?: string;
  images?: string[];
  description?: string;
  status: ProductStatus;
  createdAt: string;
  skus: Sku[];
}

export interface CategoryOption {
  id: string;
  name: string;
  parentId?: string | null;
}

export interface ProductFilterParams {
  status?: string;
  categoryId?: string;
  query?: string;
}

export interface ProductFormData {
  name: string;
  categoryId: string;
  thumbnail?: string;
  images?: string[];
  description?: string;
  // First sku (only when creating new product)
  skuCode?: string;
  price?: number;
  compareAtPrice?: number;
  attributes?: AttributePair[];
  firstSkuImageUrl?: string;
  /** The stock on hand to set for the first SKU once the product exists */
  totalStock?: number;
}

export interface SkuFormData {
  skuCode: string;
  price: number;
  compareAtPrice?: number;
  barcode?: string;
  imageUrl?: string;
  attributes: AttributePair[];
}

/** A new price for a SKU: `compareAtPrice` null removes the crossed-out price */
export interface SkuPriceChange {
  price: number;
  compareAtPrice: number | null;
}
