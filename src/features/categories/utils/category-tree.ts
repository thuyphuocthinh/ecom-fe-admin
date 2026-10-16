import type { Category, CategoryNode } from "../types/category.types";

/**
 * Returns all descendant category IDs recursively.
 */
export function getDescendantIds(id: string, list: Category[]): string[] {
  return list
    .filter((c) => c.parentId === id)
    .flatMap((c) => [c.id, ...getDescendantIds(c.id, list)]);
}

/**
 * Builds a hierarchical list of CategoryNode from a flat Category list.
 */
export function buildCategoryNodes(list: Category[]): CategoryNode[] {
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
}

/**
 * Checks whether a category can be deleted safely (no subcategories, no direct products).
 */
export function canDeleteCategory(
  idOrNode: string | CategoryNode,
  nodes: CategoryNode[] = []
): {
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
}
