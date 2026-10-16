import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/constants/queryKeys";
import { productService } from "../services/product.service";
import type { ProductFilterParams } from "../types/product.types";

export function useProductsQuery(filters: ProductFilterParams = {}) {
  return useQuery({
    queryKey: queryKeys.products.list(filters),
    queryFn: () => productService.getProducts(filters),
  });
}

export function useProductCountsQuery() {
  return useQuery({
    queryKey: queryKeys.products.counts(),
    queryFn: () => productService.getProducts(),
    select: (allProducts) => ({
      "": allProducts.length,
      PUBLISHED: allProducts.filter((p) => p.status === "PUBLISHED").length,
      DRAFT: allProducts.filter((p) => p.status === "DRAFT").length,
      ARCHIVED: allProducts.filter((p) => p.status === "ARCHIVED").length,
    }),
  });
}

export function useCategoriesQuery() {
  return useQuery({
    queryKey: queryKeys.categories.list(),
    queryFn: () => productService.getCategories(),
  });
}
