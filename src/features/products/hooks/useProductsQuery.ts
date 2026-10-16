import { useQuery } from "@tanstack/react-query";
import { productService } from "../services/product.service";
import type { ProductFilterParams } from "../types/product.types";

export function useProductsQuery(filters: ProductFilterParams = {}) {
  return useQuery({
    queryKey: ["admin", "products", filters],
    queryFn: () => productService.getProducts(filters),
  });
}

export function useProductCountsQuery() {
  return useQuery({
    queryKey: ["admin", "products", "counts"],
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
    queryKey: ["admin", "categories"],
    queryFn: () => productService.getCategories(),
  });
}
