import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/constants/queryKeys";
import { categoryService } from "../services/category.service";
import { buildCategoryNodes } from "../utils/category-tree";

/**
 * Hook to retrieve hierarchical category nodes for Tree rendering.
 * Uses TanStack Query `select` to derive tree structure from the cached category list.
 */
export function useCategoriesTreeQuery() {
  return useQuery({
    queryKey: queryKeys.categories.list(),
    queryFn: () => categoryService.getCategories(),
    select: (categories) => buildCategoryNodes(categories),
  });
}

/**
 * Hook to retrieve flat category list.
 * Shares the exact same cache key as `useCategoriesTreeQuery`.
 */
export function useCategoriesListQuery() {
  return useQuery({
    queryKey: queryKeys.categories.list(),
    queryFn: () => categoryService.getCategories(),
  });
}
