import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { voucherService } from "../services/voucher.service";
import type { VoucherFormValues } from "../schemas/voucher.schema";
import { VOUCHERS_QUERY_KEY, VOUCHER_KPIS_QUERY_KEY } from "./useVouchersQuery";

export function useVoucherMutations() {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: VOUCHERS_QUERY_KEY });
    queryClient.invalidateQueries({ queryKey: VOUCHER_KPIS_QUERY_KEY });
  };

  const createVoucher = useMutation({
    mutationFn: (data: VoucherFormValues) => voucherService.createVoucher(data),
    onSuccess: (voucher) => {
      invalidate();
      toast.success(`Đã tạo thành công voucher "${voucher.code}"`);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Không thể tạo voucher.");
    },
  });

  const updateVoucher = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<VoucherFormValues> }) =>
      voucherService.updateVoucher(id, data),
    onSuccess: (voucher) => {
      invalidate();
      toast.success(`Đã cập nhật voucher "${voucher.code}"`);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Không thể cập nhật voucher.");
    },
  });

  const toggleStatus = useMutation({
    mutationFn: (id: string) => voucherService.toggleVoucherStatus(id),
    onSuccess: (voucher) => {
      invalidate();
      const statusText =
        voucher.status === "ACTIVE" ? "Đã kích hoạt" : "Đã tạm ngưng";
      toast.success(`${statusText} voucher "${voucher.code}"`);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Thao tác thất bại.");
    },
  });

  const deleteVoucher = useMutation({
    mutationFn: (id: string) => voucherService.deleteVoucher(id),
    onSuccess: () => {
      invalidate();
      toast.success("Đã xóa voucher thành công");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Không thể xóa voucher.");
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
