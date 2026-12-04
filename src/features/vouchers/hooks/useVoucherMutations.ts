import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryKeys } from "@/constants/queryKeys";
import { voucherService } from "../services/voucher.service";
import type { VoucherFormValues } from "../schemas/voucher.schema";

export function useVoucherMutations() {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.vouchers.all });
  };

  const createVoucher = useMutation({
    mutationFn: (data: VoucherFormValues) => voucherService.createVoucher(data),
    onSuccess: (voucher, variables) => {
      toast.success(
        variables.notifyCustomers
          ? `Đã tạo voucher "${voucher.code}" và đưa thông báo vào hàng đợi gửi tới khách hàng`
          : `Đã tạo thành công voucher "${voucher.code}"`,
      );
    },
    onSettled: () => {
      invalidate();
    },
  });

  const updateVoucher = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<VoucherFormValues> }) =>
      voucherService.updateVoucher(id, data),
    onSuccess: (voucher) => {
      toast.success(`Đã cập nhật voucher "${voucher.code}"`);
    },
    onSettled: () => {
      invalidate();
    },
  });

  const toggleStatus = useMutation({
    mutationFn: (id: string) => voucherService.toggleVoucherStatus(id),
    onSuccess: (voucher) => {
      const statusText =
        voucher.status === "ACTIVE" ? "Đã kích hoạt" : "Đã tạm ngưng";
      toast.success(`${statusText} voucher "${voucher.code}"`);
    },
    onSettled: () => {
      invalidate();
    },
  });

  const deleteVoucher = useMutation({
    mutationFn: (id: string) => voucherService.deleteVoucher(id),
    onSuccess: () => {
      toast.success("Đã xóa voucher thành công");
    },
    onSettled: () => {
      invalidate();
    },
  });

  const notifyVoucher = useMutation({
    mutationFn: (id: string) => voucherService.notifyVoucher(id),
    onSuccess: (res) => {
      toast.success(
        `Đã đưa thông báo voucher "${res.code}" vào hàng đợi gửi tới khách hàng`,
      );
    },
  });

  return {
    createVoucher,
    updateVoucher,
    toggleStatus,
    deleteVoucher,
    notifyVoucher,
    isPending:
      createVoucher.isPending ||
      updateVoucher.isPending ||
      toggleStatus.isPending ||
      deleteVoucher.isPending ||
      notifyVoucher.isPending,
  };
}
