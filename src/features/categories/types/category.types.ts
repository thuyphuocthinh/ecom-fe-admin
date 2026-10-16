export interface Category {
  id: string;
  name: string;
  parentId?: string | null;
}

export interface CategoryNode {
  id: string;
  name: string;
  parentId: string | null;
  depth: number;
  childrenCount: number;
  directProductCount: number;
  totalProductCount: number;
  hasChildren: boolean;
}

export interface CategoryFormData {
  name: string;
  parentId?: string | null;
}

export interface MoveCategoryFormData {
  newParentId: string | null;
}

export interface CategoryOption {
  id: string;
  name: string;
  parentId?: string | null;
}
