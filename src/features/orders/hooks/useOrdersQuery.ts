import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/constants/queryKeys";
import { orderService } from "../services/order.service";
import type { OrderFilterParams, AdminOrderDetail } from "../types/order.types";

/**
 * Hook to retrieve orders matching the specified filters.
 */
export function useOrdersQuery(filters: OrderFilterParams = {}) {
  return useQuery({
    queryKey: queryKeys.orders.list(filters),
    queryFn: () => orderService.getOrders(filters),
    // The old page stays on screen while the next one loads, so the table does not flash empty
    placeholderData: keepPreviousData,
  });
}

/**
 * Hook to retrieve order status counts from admin counts API.
 */
export function useOrderCountsQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: queryKeys.orders.counts(),
    queryFn: () => orderService.getOrderCounts(),
    enabled: options?.enabled ?? true,
  });
}

/**
 * Hook to retrieve rich order detail by ID.
 */
export function useOrderDetailQuery(id: string | null | undefined) {
  return useQuery<AdminOrderDetail>({
    queryKey: queryKeys.orders.detail(id || ""),
    queryFn: () => orderService.getOrderDetail(id!),
    enabled: Boolean(id),
  });
}
