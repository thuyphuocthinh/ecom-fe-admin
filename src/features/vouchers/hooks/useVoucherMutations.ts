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
    onSuccess: (voucher) => {
      toast.success(`Đã tạo thành công voucher "${voucher.code}"`);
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

  return {
    createVoucher,
    updateVoucher,
    toggleStatus,
    deleteVoucher,
    isPending:
      createVoucher.isPending ||
      updateVoucher.isPending ||
      toggleStatus.isPending ||
      deleteVoucher.isPending,
  };
}
