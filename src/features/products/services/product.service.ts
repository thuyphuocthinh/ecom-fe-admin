import { api, createIdempotencyKey } from "@/libs/api";
import type { components } from "@/libs/api";
import type {
  Product,
  Sku,
  ProductStatus,
  ProductFilterParams,
  ProductFormData,
  SkuFormData,
} from "../types/product.types";

export type ProductDto = components["schemas"]["ProductResponseDto"];
export type SkuDto = components["schemas"]["SkuResponseDto"];

export function mapDtoToProduct(dto: ProductDto): Product {
  return {
    id: dto.id,
    name: dto.name,
    categoryId: dto.categoryId,
    thumbnail: typeof dto.thumbnail === "string" ? dto.thumbnail : undefined,
    description: typeof dto.description === "string" ? dto.description : undefined,
    status: (dto.status as ProductStatus) || "DRAFT",
    createdAt: dto.createdAt,
    skus: (dto.skus || []).map((s: SkuDto) => ({
      id: s.id,
      skuCode: s.skuCode,
      price: s.price,
      compareAtPrice: typeof s.compareAtPrice === "number" ? s.compareAtPrice : null,
      barcode: null,
      totalStock: 0,
      reserved: 0,
    })),
  };
}

/**
 * Pure Product API Service: strictly encapsulates HTTP calls to backend endpoints.
 * Contains no business logic, no cross-domain coordination, and no local state.
 */
export const productService = {
  async getProducts(filters: ProductFilterParams = {}): Promise<Product[]> {
    const query: Record<string, string | number | undefined> = {};
    if (filters.status) query.status = filters.status;
    if (filters.categoryId) query.categoryId = filters.categoryId;
    if (filters.query) query.search = filters.query;

    const res = await api.get("/admin/catalog/products", { query });
    const data = res?.data;
    const dtoList: ProductDto[] = Array.isArray(data)
      ? (data as ProductDto[])
      : (data && typeof data === "object" && "data" in data && Array.isArray((data as any).data))
        ? (data as any).data
        : [];

    return dtoList.map(mapDtoToProduct);
  },

  async getProductById(id: string): Promise<Product> {
    const res = await api.get<"/admin/catalog/products/{id}", ProductDto>(
      "/admin/catalog/products/{id}",
      {
        params: { id },
      }
    );

    return mapDtoToProduct(res.data);
  },

  async createProduct(data: ProductFormData): Promise<Product> {
    const skusPayload = data.skuCode && data.price
      ? [
          {
            skuCode: data.skuCode.trim().toUpperCase(),
            price: data.price,
            compareAtPrice: data.compareAtPrice,
            attributes: {},
          },
        ]
      : undefined;

    const res = await api.post<"/admin/catalog/products", ProductDto>(
      "/admin/catalog/products",
      {
        body: {
          name: data.name.trim(),
          categoryId: data.categoryId,
          thumbnail: data.thumbnail?.trim() || undefined,
          description: data.description?.trim() || undefined,
          skus: skusPayload,
        },
        idempotencyKey: createIdempotencyKey(),
      }
    );

    return mapDtoToProduct(res.data);
  },

  async updateProduct(id: string, data: Partial<ProductFormData>): Promise<Product> {
    const res = await api.patch<"/admin/catalog/products/{id}", ProductDto>(
      "/admin/catalog/products/{id}",
      {
        params: { id },
        body: {
          name: data.name?.trim(),
          thumbnail: data.thumbnail?.trim() || undefined,
          description: data.description?.trim() || undefined,
        },
      }
    );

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
    const res = await api.post<"/admin/catalog/products/{id}/skus", SkuDto>(
      "/admin/catalog/products/{id}/skus",
      {
        params: { id: productId },
        body: {
          skuCode: data.skuCode.trim().toUpperCase(),
          price: data.price,
          barcode: data.barcode?.trim() || undefined,
          attributes: {},
        },
        idempotencyKey: createIdempotencyKey(),
      }
    );

    const s = res.data;
    return {
      id: s.id,
      skuCode: s.skuCode,
      price: s.price,
      compareAtPrice: typeof s.compareAtPrice === "number" ? s.compareAtPrice : null,
      barcode: null,
      totalStock: 0,
      reserved: 0,
    };
  },

  async updateSkuPrice(productId: string, skuId: string, price: number): Promise<Sku> {
    const res = await api.patch<"/admin/catalog/products/{id}/skus/{skuId}/price", SkuDto>(
      "/admin/catalog/products/{id}/skus/{skuId}/price",
      {
        params: { id: productId, skuId },
        body: { price },
      }
    );

    const s = res.data;
    return {
      id: s.id,
      skuCode: s.skuCode,
      price: s.price,
      compareAtPrice: typeof s.compareAtPrice === "number" ? s.compareAtPrice : null,
      barcode: null,
      totalStock: 0,
      reserved: 0,
    };
  },

  async deleteSku(productId: string, skuId: string): Promise<void> {
    await api.delete("/admin/catalog/products/{id}/skus/{skuId}", {
      params: { id: productId, skuId },
    });
  },
};
