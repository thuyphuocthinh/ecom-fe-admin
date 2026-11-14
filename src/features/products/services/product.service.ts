import { api, createIdempotencyKey } from "@/libs/api";
import type { components } from "@/libs/api";
import { attributesToRecord } from "../utils/attributes";
import type {
  Product,
  Sku,
  ProductStatus,
  ProductFilterParams,
  ProductFormData,
  SkuFormData,
  SkuPriceChange,
} from "../types/product.types";

export type ProductDto = components["schemas"]["ProductResponseDto"];
export type SkuDto = components["schemas"]["SkuResponseDto"];

export interface UploadImageResult {
  url: string;
  publicId: string;
  format: string;
  size: number;
}

export interface UploadMultipleImagesResult {
  items: UploadImageResult[];
}

/** The most the backend gives in one page of the admin product list */
export const PRODUCTS_PAGE_SIZE = 50;

export interface ProductPage {
  items: Product[];
  nextCursor: string | null;
  hasMore: boolean;
}

export function mapDtoToSku(s: SkuDto): Sku {
  return {
    id: s.id,
    skuCode: s.skuCode,
    price: s.price,
    compareAtPrice: typeof s.compareAtPrice === "number" ? s.compareAtPrice : null,
    imageUrl: typeof s.imageUrl === "string" ? s.imageUrl : undefined,
    attributes: (s.attributes ?? {}) as Record<string, string>,
  };
}

export function mapDtoToProduct(dto: ProductDto): Product {
  return {
    id: dto.id,
    name: dto.name,
    categoryId: dto.categoryId,
    categoryName:
      typeof dto.categoryName === "string" ? dto.categoryName : undefined,
    thumbnail: typeof dto.thumbnail === "string" ? dto.thumbnail : undefined,
    images: Array.isArray(dto.images) ? dto.images : [],
    description: typeof dto.description === "string" ? dto.description : undefined,
    status: (dto.status as ProductStatus) || "DRAFT",
    createdAt: dto.createdAt,
    skus: (dto.skus || []).map(mapDtoToSku),
  };
}

/**
 * Pure Product API Service: strictly encapsulates HTTP calls to backend endpoints.
 * Contains no business logic, no cross-domain coordination, and no local state.
 */
export const productService = {
  /**
   * One page of products. The list is read by cursor (the backend has no page numbers for it):
   * give the `nextCursor` of the page before to read the next one.
   */
  async getProductPage(
    filters: ProductFilterParams = {},
    cursor?: string,
  ): Promise<ProductPage> {
    const query: Record<string, string | number | undefined> = {
      limit: PRODUCTS_PAGE_SIZE,
      cursor,
    };
    if (filters.status) query.status = filters.status;
    if (filters.categoryId) query.categoryId = filters.categoryId;
    if (filters.query) query.search = filters.query;

    const res = await api.get("/admin/catalog/products", { query });
    const data = res?.data;
    const dtoList: ProductDto[] = Array.isArray(data) ? data : [];

    return {
      items: dtoList.map(mapDtoToProduct),
      nextCursor: res.meta?.nextCursor ?? null,
      hasMore: Boolean(res.meta?.hasMore),
    };
  },

  /** How many products there are in all and in each status, counted by the backend. */
  async getProductCounts(): Promise<Record<string, number>> {
    const res = await api.get("/admin/catalog/products/counts");
    const counts = res.data ?? {};
    return {
      "": counts.ALL ?? 0,
      PUBLISHED: counts.PUBLISHED ?? 0,
      DRAFT: counts.DRAFT ?? 0,
      ARCHIVED: counts.ARCHIVED ?? 0,
    };
  },

  async getProductById(id: string): Promise<Product> {
    const res = await api.get("/admin/catalog/products/{id}", {
      params: { id },
    });

    return mapDtoToProduct(res.data);
  },

  async createProduct(data: ProductFormData): Promise<Product> {
    const skusPayload = data.skuCode && data.price
      ? [
          {
            skuCode: data.skuCode.trim().toUpperCase(),
            price: data.price,
            compareAtPrice: data.compareAtPrice,
            imageUrl: data.firstSkuImageUrl?.trim() || undefined,
            attributes: attributesToRecord(data.attributes),
          },
        ]
      : undefined;

    const res = await api.post("/admin/catalog/products", {
      body: {
        name: data.name.trim(),
        categoryId: data.categoryId,
        thumbnail: data.thumbnail?.trim() || undefined,
        images: data.images,
        description: data.description?.trim() || undefined,
        skus: skusPayload,
      },
      idempotencyKey: createIdempotencyKey(),
    });

    return mapDtoToProduct(res.data);
  },

  async updateProduct(id: string, data: Partial<ProductFormData>): Promise<Product> {
    const res = await api.patch("/admin/catalog/products/{id}", {
      params: { id },
      body: {
        name: data.name?.trim(),
        categoryId: data.categoryId,
        thumbnail: data.thumbnail?.trim() || undefined,
        images: data.images,
        description: data.description?.trim() || undefined,
      },
    });

    return mapDtoToProduct(res.data);
  },

  async publishProduct(id: string): Promise<void> {
    await api.patch("/admin/catalog/products/{id}/publish", {
      params: { id },
    });
  },

  async unpublishProduct(id: string): Promise<void> {
    await api.patch("/admin/catalog/products/{id}/unpublish", {
      params: { id },
    });
  },

  async addSku(productId: string, data: SkuFormData): Promise<Sku> {
    const res = await api.post("/admin/catalog/products/{id}/skus", {
      params: { id: productId },
      body: {
        skuCode: data.skuCode.trim().toUpperCase(),
        price: data.price,
        compareAtPrice: data.compareAtPrice,
        barcode: data.barcode?.trim() || undefined,
        imageUrl: data.imageUrl?.trim() || undefined,
        attributes: attributesToRecord(data.attributes),
      },
      idempotencyKey: createIdempotencyKey(),
    });

    return mapDtoToSku(res.data);
  },

  /** Changes the price of a SKU, and sets or removes (null) its crossed-out price. */
  async updateSkuPrice(
    productId: string,
    skuId: string,
    change: SkuPriceChange,
  ): Promise<Sku> {
    const res = await api.patch("/admin/catalog/products/{id}/skus/{skuId}/price", {
      params: { id: productId, skuId },
      body: {
        price: change.price,
        compareAtPrice: change.compareAtPrice,
      },
    });

    return mapDtoToSku(res.data);
  },

  async updateSkuImage(
    productId: string,
    skuId: string,
    imageUrl?: string | null,
  ): Promise<Sku> {
    const res = await api.patch(
      "/admin/catalog/products/{id}/skus/{skuId}/image",
      {
        params: { id: productId, skuId },
        body: { imageUrl: imageUrl ?? null },
      }
    );

    const skuDto = (res.data.skus as SkuDto[] | undefined)?.find((s) => s.id === skuId);
    if (!skuDto) {
      throw new Error(`SKU ${skuId} not found in product response`);
    }
    return mapDtoToSku(skuDto);
  },

  async deleteSku(productId: string, skuId: string): Promise<void> {
    await api.delete("/admin/catalog/products/{id}/skus/{skuId}", {
      params: { id: productId, skuId },
    });
  },

  /**
   * Tải 1 file ảnh trực tiếp lên Cloudinary qua Catalog endpoint
   */
  async uploadImage(file: File): Promise<UploadImageResult> {
    const formData = new FormData();
    formData.append("file", file);
    const res = await api.post("/admin/catalog/products/upload-image", {
      body: formData,
    });
    return res.data;
  },

  /**
   * Tải nhiều file ảnh cùng lúc lên Cloudinary (Thư viện Gallery sản phẩm)
   */
  async uploadImages(files: File[]): Promise<UploadMultipleImagesResult> {
    const formData = new FormData();
    files.forEach((f) => formData.append("files", f));
    const res = await api.post("/admin/catalog/products/upload-images", {
      body: formData,
    });
    return res.data;
  },
};
