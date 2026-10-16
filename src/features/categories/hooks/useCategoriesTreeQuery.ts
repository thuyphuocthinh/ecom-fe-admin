import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/constants/queryKeys";
import { categoryService } from "../services/category.service";

export function useCategoriesTreeQuery() {
  return useQuery({
    queryKey: queryKeys.categories.tree(),
    queryFn: () => categoryService.getCategoryNodes(),
  });
}

export function useCategoriesListQuery() {
  return useQuery({
    queryKey: queryKeys.categories.list(),
    queryFn: () => categoryService.getCategories(),
  });
}
