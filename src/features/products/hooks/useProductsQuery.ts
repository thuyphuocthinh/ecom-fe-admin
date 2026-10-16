import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/constants/queryKeys";
import { productService } from "../services/product.service";
import type { ProductFilterParams } from "../types/product.types";

/**
 * Hook to retrieve products matching the specified filters.
 */
export function useProductsQuery(filters: ProductFilterParams = {}) {
  return useQuery({
    queryKey: queryKeys.products.list(filters),
    queryFn: () => productService.getProducts(filters),
  });
}

/**
 * Hook to retrieve product status counts.
 * Uses TanStack Query `select` to derive counts from the product list query.
 */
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
