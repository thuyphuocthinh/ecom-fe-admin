import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/constants/queryKeys";
import { orderService } from "../services/order.service";
import type { OrderFilterParams, OrderStatus } from "../types/order.types";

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
 * Hook to retrieve order status counts.
 * Uses TanStack Query `select` to derive counts from the all-orders query.
 */
export function useOrderCountsQuery() {
  return useQuery({
    queryKey: queryKeys.orders.counts(),
    queryFn: () => orderService.getOrders(),
    select: (allOrders) => ({
      "": allOrders.length,
      CONFIRMED: allOrders.filter((o) => o.status === "CONFIRMED").length,
      SHIPPING: allOrders.filter((o) => o.status === "SHIPPING").length,
      DELIVERED: allOrders.filter((o) => o.status === "DELIVERED").length,
      CANCELLED: allOrders.filter((o) => o.status === "CANCELLED").length,
    } as Record<OrderStatus | "", number>),
  });
}
