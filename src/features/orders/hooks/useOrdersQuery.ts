import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/constants/queryKeys";
import { orderService } from "../services/order.service";
import type { OrderFilterParams } from "../types/order.types";

/**
 * Hook to retrieve orders matching the specified filters.
 */
export function useOrdersQuery(filters: OrderFilterParams = {}) {
  return useQuery({
    queryKey: queryKeys.orders.list(filters),
    queryFn: () => orderService.getOrders(filters),
  });
}

/**
 * Hook to retrieve order status counts from admin counts API.
 */
export function useOrderCountsQuery() {
  return useQuery({
    queryKey: queryKeys.orders.counts(),
    queryFn: () => orderService.getOrderCounts(),
  });
}
