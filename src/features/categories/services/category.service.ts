import { api, createIdempotencyKey } from "@/libs/api";
import type {
  Category,
  CategoryFormData,
  CategoryNode,
} from "../types/category.types";

export interface CategoryApiResponse {
  id: string;
  name: string;
  slug?: string;
  parentId?: string | null;
  path?: string;
  createdAt?: string;
  updatedAt?: string;
}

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

  getDescendantIds(id: string, list: Category[]): string[] {
    return list
      .filter((c) => c.parentId === id)
      .flatMap((c) => [c.id, ...this.getDescendantIds(c.id, list)]);
  },

  buildCategoryNodes(list: Category[]): CategoryNode[] {
    const nodes: CategoryNode[] = [];

    const walk = (parentId: string | null, depth: number) => {
      const children = list.filter((c) => c.parentId === parentId);
      for (const child of children) {
        const kidsCount = list.filter((c) => c.parentId === child.id).length;

        nodes.push({
          id: child.id,
          name: child.name,
          parentId: child.parentId ?? null,
          depth,
          childrenCount: kidsCount,
          directProductCount: 0,
          totalProductCount: 0,
          hasChildren: kidsCount > 0,
        });

        walk(child.id, depth + 1);
      }
    };

    walk(null, 0);
    return nodes;
  },

  async getCategoryNodes(): Promise<CategoryNode[]> {
    const categories = await this.getCategories();
    return this.buildCategoryNodes(categories);
  },

  async createCategory(data: CategoryFormData): Promise<Category> {
    const name = data.name.trim();
    if (!name) throw new Error("Tên danh mục không được để trống.");

    const res = await api.post<"/admin/catalog/categories", CategoryApiResponse>("/admin/catalog/categories", {
      body: {
        name,
        parentId: data.parentId || undefined,
      },
      idempotencyKey: createIdempotencyKey(),
    });

    const item = res.data;
    return {
      id: item.id,
      name: item.name,
      parentId: item.parentId || null,
    };
  },

  async updateCategory(id: string, name: string): Promise<Category> {
    const trimmed = name.trim();
    if (!trimmed) throw new Error("Tên danh mục không được để trống.");

    const res = await api.patch<"/admin/catalog/categories/{id}", CategoryApiResponse>("/admin/catalog/categories/{id}", {
      params: { id },
      body: { name: trimmed },
    });

    const item = res.data;
    return {
      id: item.id,
      name: item.name,
      parentId: item.parentId || null,
    };
  },

  async moveCategory(id: string, newParentId: string | null): Promise<Category> {
    if (newParentId === id) {
      throw new Error("Không thể chọn chính danh mục này làm danh mục cha.");
    }

    const res = await api.patch<"/admin/catalog/categories/{id}/move", CategoryApiResponse>("/admin/catalog/categories/{id}/move", {
      params: { id },
      body: {
        newParentId: (newParentId as any) ?? null,
      },
    });

    const item = res.data;
    return {
      id: item.id,
      name: item.name,
      parentId: item.parentId || null,
    };
  },

  canDeleteCategory(idOrNode: string | CategoryNode, nodes: CategoryNode[] = []): {
    canDelete: boolean;
    productCount: number;
    childCount: number;
    name: string;
  } {
    const node = typeof idOrNode === "string" ? nodes.find((n) => n.id === idOrNode) : idOrNode;
    const name = node?.name ?? (typeof idOrNode === "string" ? idOrNode : idOrNode.name);
    const childCount = node?.childrenCount ?? 0;
    const productCount = node?.directProductCount ?? 0;
    return {
      canDelete: childCount === 0 && productCount === 0,
      productCount,
      childCount,
      name,
    };
  },

  async deleteCategory(id: string): Promise<void> {
    await api.delete("/admin/catalog/categories/{id}", {
      params: { id },
    });
  },
};
