import { api, createIdempotencyKey } from "@/libs/api";
import type { components } from "@/libs/api";
import type { Category, CategoryFormData } from "../types/category.types";

export type MoveCategoryDto = components["schemas"]["MoveCategoryDto"];

export interface CategoryApiResponse {
  id: string;
  name: string;
  slug?: string;
  parentId?: string | null;
  path?: string;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Pure Category API Service: strictly encapsulates HTTP calls to backend endpoints.
 * Contains no business logic, no UI transformation, and no local state.
 */
export const categoryService = {
  async getCategories(): Promise<Category[]> {
    const res = await api.get<"/catalog/categories", CategoryApiResponse[]>("/catalog/categories");
    const items = res?.data;
    if (Array.isArray(items)) {
      return items.map((c) => ({
        id: c.id,
        name: c.name,
        parentId: c.parentId || null,
      }));
    }
    return [];
  },

  async createCategory(data: CategoryFormData): Promise<Category> {
    const res = await api.post<"/admin/catalog/categories", CategoryApiResponse>(
      "/admin/catalog/categories",
      {
        body: {
          name: data.name.trim(),
          parentId: data.parentId || undefined,
        },
        idempotencyKey: createIdempotencyKey(),
      }
    );

    const item = res.data;
    return {
      id: item.id,
      name: item.name,
      parentId: item.parentId || null,
    };
  },

  async updateCategory(id: string, name: string): Promise<Category> {
    const res = await api.patch<"/admin/catalog/categories/{id}", CategoryApiResponse>(
      "/admin/catalog/categories/{id}",
      {
        params: { id },
        body: { name: name.trim() },
      }
    );

    const item = res.data;
    return {
      id: item.id,
      name: item.name,
      parentId: item.parentId || null,
    };
  },

  async moveCategory(id: string, newParentId: string | null): Promise<Category> {
    const res = await api.patch<"/admin/catalog/categories/{id}/move", CategoryApiResponse>(
      "/admin/catalog/categories/{id}/move",
      {
        params: { id },
        body: {
          newParentId: (newParentId ?? null) as unknown as MoveCategoryDto["newParentId"],
        },
      }
    );

    const item = res.data;
    return {
      id: item.id,
      name: item.name,
      parentId: item.parentId || null,
    };
  },

  async deleteCategory(id: string): Promise<void> {
    await api.delete("/admin/catalog/categories/{id}", {
      params: { id },
    });
  },
};
