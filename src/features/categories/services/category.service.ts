import { apiClient, isMockMode } from "@/libs/apiClient";
import type {
  Category,
  CategoryFormData,
  CategoryNode,
} from "../types/category.types";

const INITIAL_CATEGORIES: Category[] = [
  { id: "cat-nam", name: "Thời trang nam", parentId: null },
  { id: "cat-somi", name: "Áo sơ mi", parentId: "cat-nam" },
  { id: "cat-jeans", name: "Quần jeans", parentId: "cat-nam" },
  { id: "cat-thun", name: "Áo thun", parentId: "cat-nam" },
  { id: "cat-khoac", name: "Áo khoác", parentId: "cat-nam" },
  { id: "cat-nu", name: "Thời trang nữ", parentId: null },
  { id: "cat-dam", name: "Váy đầm", parentId: "cat-nu" },
  { id: "cat-aukieu", name: "Áo kiểu", parentId: "cat-nu" },
  { id: "cat-chanvay", name: "Chân váy", parentId: "cat-nu" },
  { id: "cat-pk", name: "Phụ kiện", parentId: null },
  { id: "cat-thatlung", name: "Thắt lưng", parentId: "cat-pk" },
  { id: "cat-tui", name: "Túi xách", parentId: "cat-pk" },
  { id: "cat-non", name: "Mũ nón", parentId: "cat-pk" },
  { id: "cat-giay", name: "Giày dép", parentId: null },
  { id: "cat-sneaker", name: "Sneaker", parentId: "cat-giay" },
  { id: "cat-sandal", name: "Sandal", parentId: "cat-giay" },
];

let categoriesStore: Category[] = JSON.parse(JSON.stringify(INITIAL_CATEGORIES));

export const categoryService = {
  async getCategories(): Promise<Category[]> {
    if (!isMockMode()) {
      try {
        const res = await apiClient.get<Category[]>("/admin/catalog/categories");
        if (Array.isArray(res)) return res;
      } catch {
        // Fallback to local store
      }
    }
    return [...categoriesStore];
  },

  getDescendantIds(id: string, list: Category[] = categoriesStore): string[] {
    return list
      .filter((c) => c.parentId === id)
      .flatMap((c) => [c.id, ...this.getDescendantIds(c.id, list)]);
  },

  getDirectProductCount(id: string): number {
    return categoriesStore.filter((c) => c.parentId === id).length ? 0 : 3;
  },

  getTotalProductCount(id: string): number {
    const allIds = [id, ...this.getDescendantIds(id)];
    return allIds.length * 3;
  },

  getCategoryNodes(): CategoryNode[] {
    const nodes: CategoryNode[] = [];

    const walk = (parentId: string | null, depth: number) => {
      const children = categoriesStore.filter((c) => c.parentId === parentId);
      for (const child of children) {
        const directCount = this.getDirectProductCount(child.id);
        const totalCount = this.getTotalProductCount(child.id);
        const kidsCount = categoriesStore.filter((c) => c.parentId === child.id).length;

        nodes.push({
          id: child.id,
          name: child.name,
          parentId: child.parentId ?? null,
          depth,
          childrenCount: kidsCount,
          directProductCount: directCount,
          totalProductCount: totalCount,
          hasChildren: kidsCount > 0,
        });

        walk(child.id, depth + 1);
      }
    };

    walk(null, 0);
    return nodes;
  },

  async createCategory(data: CategoryFormData): Promise<Category> {
    if (!isMockMode()) {
      try {
        const res = await apiClient.post<Category>("/admin/catalog/categories", data);
        categoriesStore.push(res);
        return res;
      } catch {
        // Fallback to local creation
      }
    }

    const name = data.name.trim();
    if (!name) throw new Error("Tên danh mục không được để trống.");

    const newCategory: Category = {
      id: `cat-${Date.now()}`,
      name,
      parentId: data.parentId || null,
    };

    categoriesStore.push(newCategory);
    return newCategory;
  },

  async updateCategory(id: string, name: string): Promise<Category> {
    if (!isMockMode()) {
      try {
        const res = await apiClient.patch<Category>(`/admin/catalog/categories/${id}`, { name });
        const cat = categoriesStore.find((c) => c.id === id);
        if (cat) cat.name = name;
        return res;
      } catch {
        // Fallback
      }
    }

    const cat = categoriesStore.find((c) => c.id === id);
    if (!cat) throw new Error("Không tìm thấy danh mục.");

    const trimmed = name.trim();
    if (!trimmed) throw new Error("Tên danh mục không được để trống.");

    cat.name = trimmed;
    return cat;
  },

  async moveCategory(id: string, newParentId: string | null): Promise<Category> {
    if (!isMockMode()) {
      try {
        const res = await apiClient.patch<Category>(`/admin/catalog/categories/${id}/move`, {
          newParentId,
        });
        const cat = categoriesStore.find((c) => c.id === id);
        if (cat) cat.parentId = newParentId;
        return res;
      } catch {
        // Fallback
      }
    }

    const cat = categoriesStore.find((c) => c.id === id);
    if (!cat) throw new Error("Không tìm thấy danh mục.");

    if (newParentId) {
      if (newParentId === id) {
        throw new Error("Không thể chọn chính danh mục này làm danh mục cha.");
      }
      const descendants = this.getDescendantIds(id);
      if (descendants.includes(newParentId)) {
        throw new Error("Không thể di chuyển danh mục vào chính nhánh con của nó.");
      }
    }

    cat.parentId = newParentId || null;
    return cat;
  },

  canDeleteCategory(id: string): {
    canDelete: boolean;
    productCount: number;
    childCount: number;
    name: string;
  } {
    const cat = categoriesStore.find((c) => c.id === id);
    if (!cat) throw new Error("Không tìm thấy danh mục.");

    const childCount = categoriesStore.filter((c) => c.parentId === id).length;
    const productCount = this.getDirectProductCount(id);

    return {
      canDelete: childCount === 0 && productCount === 0,
      productCount,
      childCount,
      name: cat.name,
    };
  },

  async deleteCategory(id: string): Promise<void> {
    const check = this.canDeleteCategory(id);
    if (!check.canDelete) {
      const parts = [
        check.productCount > 0 ? `${check.productCount} sản phẩm` : "",
        check.childCount > 0 ? `${check.childCount} danh mục con` : "",
      ].filter(Boolean);
      throw new Error(
        `Không thể xóa “${check.name}” vì còn ${parts.join(" và ")}. Hãy chuyển chúng đi trước.`
      );
    }

    if (!isMockMode()) {
      try {
        await apiClient.delete(`/admin/catalog/categories/${id}`);
      } catch {
        // Fallback
      }
    }

    categoriesStore = categoriesStore.filter((c) => c.id !== id);
  },

  resetStore(): void {
    categoriesStore = JSON.parse(JSON.stringify(INITIAL_CATEGORIES));
  },
};
