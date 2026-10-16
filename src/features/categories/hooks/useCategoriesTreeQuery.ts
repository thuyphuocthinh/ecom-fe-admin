import { useQuery } from "@tanstack/react-query";
import { categoryService } from "../services/category.service";

export function useCategoriesTreeQuery() {
  return useQuery({
    queryKey: ["admin", "categories", "tree"],
    queryFn: () => categoryService.getCategoryNodes(),
  });
}

export function useCategoriesListQuery() {
  return useQuery({
    queryKey: ["admin", "categories", "list"],
    queryFn: () => categoryService.getCategories(),
  });
}
