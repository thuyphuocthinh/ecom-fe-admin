import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/constants/queryKeys";
import { productService } from "../services/product.service";
import type { Product, ProductFilterParams } from "../types/product.types";

/**
 * The products matching the filters, read page by page by cursor: `fetchNextPage` adds the next
 * page, and `data.products` is every product loaded so far.
 */
export function useProductsQuery(filters: ProductFilterParams = {}) {
  return useInfiniteQuery({
    queryKey: queryKeys.products.list(filters),
    queryFn: ({ pageParam }) => productService.getProductPage(filters, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.hasMore && lastPage.nextCursor ? lastPage.nextCursor : undefined,
    select: (data) => ({
      products: data.pages.flatMap((page) => page.items),
    }),
  });
}

/** Product counts per status for the filter tabs, counted by the backend. */
export function useProductCountsQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: queryKeys.products.counts(),
    queryFn: () => productService.getProductCounts(),
    enabled: options?.enabled ?? true,
  });
}

/** Rich product detail by ID. */
export function useProductDetailQuery(id: string | null | undefined) {
  return useQuery<Product>({
    queryKey: queryKeys.products.detail(id || ""),
    queryFn: () => productService.getProductById(id!),
    enabled: Boolean(id),
  });
}
