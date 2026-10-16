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
      invalidateOrders();
      toast.success(`Đơn #${order.shortCode} đã chuyển sang đang giao`);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Không thể chuyển trạng thái giao hàng");
    },
  });

  const deliverOrder = useMutation({
    mutationFn: (id: string) => orderService.deliverOrder(id),
    onSuccess: (order) => {
      invalidateOrders();
      toast.success(`Đơn #${order.shortCode} đã giao xong`);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Không thể xác nhận giao hàng");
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
      invalidateOrders();
      const actionText =
        targetStatus === "SHIPPING"
          ? "chuyển sang đang giao"
          : "xác nhận đã giao xong";
      toast.success(`Đã ${actionText} cho ${ids.length} đơn hàng`);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Không thể thực hiện thao tác hàng loạt");
    },
  });

  return {
    shipOrder,
    deliverOrder,
    bulkDispatch,
    isPending:
      shipOrder.isPending || deliverOrder.isPending || bulkDispatch.isPending,
  };
}
