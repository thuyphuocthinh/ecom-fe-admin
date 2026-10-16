export type ProductStatus = "PUBLISHED" | "DRAFT" | "ARCHIVED";

export interface Sku {
  id: string;
  skuCode: string;
  price: number;
  compareAtPrice?: number | null;
  barcode?: string | null;
  totalStock: number;
  reserved: number;
}

export interface Product {
  id: string;
  name: string;
  categoryId: string;
  categoryName?: string;
  thumbnail?: string;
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
  description?: string;
  // First sku (only when creating new product)
  skuCode?: string;
  price?: number;
  compareAtPrice?: number;
  totalStock?: number;
}

export interface SkuFormData {
  skuCode: string;
  price: number;
  barcode?: string;
}
