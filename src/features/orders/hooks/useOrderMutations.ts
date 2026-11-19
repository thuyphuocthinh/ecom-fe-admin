import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryKeys } from "@/constants/queryKeys";
import { orderService } from "../services/order.service";

/**
 * Hook for order dispatch mutations (Ship, Deliver, Bulk dispatch).
 */
export function useOrderMutations() {
  const queryClient = useQueryClient();

  const invalidateOrders = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
  };

  const shipOrder = useMutation({
    mutationFn: (id: string) => orderService.shipOrder(id),
    onSuccess: (order) => {
      toast.success(`Đơn #${order.shortCode} đã chuyển sang đang giao`);
    },
    onSettled: () => {
      invalidateOrders();
    },
  });

  const deliverOrder = useMutation({
    mutationFn: (id: string) => orderService.deliverOrder(id),
    onSuccess: (order) => {
      toast.success(`Đơn #${order.shortCode} đã giao xong`);
    },
    onSettled: () => {
      invalidateOrders();
    },
  });

  const bulkDispatch = useMutation({
    mutationFn: ({
      ids,
      targetStatus,
    }: {
      ids: string[];
      targetStatus: "SHIPPING" | "DELIVERED";
    }) => orderService.bulkDispatch(ids, targetStatus),
    onSuccess: (_, { ids, targetStatus }) => {
      const actionText =
        targetStatus === "SHIPPING"
          ? "chuyển sang đang giao"
          : "xác nhận đã giao xong";
      toast.success(`Đã ${actionText} cho ${ids.length} đơn hàng`);
    },
    onSettled: () => {
      invalidateOrders();
    },
  });

  const cancelOrder = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      orderService.cancelOrder(id, reason),
    onSuccess: (order) => {
      toast.success(`Đã hủy thành công đơn hàng #${order.shortCode || order.id}`);
    },
    onSettled: () => {
      invalidateOrders();
    },
  });

  return {
    shipOrder,
    deliverOrder,
    bulkDispatch,
    cancelOrder,
    isPending:
      shipOrder.isPending ||
      deliverOrder.isPending ||
      bulkDispatch.isPending ||
      cancelOrder.isPending,
  };
}
