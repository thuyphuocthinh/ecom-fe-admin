import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal, Button, Textarea } from "@/components/ui";
import {
  cancelOrderSchema,
  type CancelOrderFormValues,
} from "../schemas/order.schema";

export interface CancelOrderDialogProps {
  isOpen: boolean;
  onClose: () => void;
  orderId: string | null;
  shortCode?: string;
  onConfirm: (reason: string) => Promise<void>;
  isSubmitting?: boolean;
}

export function CancelOrderDialog({
  isOpen,
  onClose,
  orderId,
  shortCode,
  onConfirm,
  isSubmitting = false,
}: CancelOrderDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CancelOrderFormValues>({
    resolver: zodResolver(cancelOrderSchema),
    defaultValues: { reason: "" },
  });

  useEffect(() => {
    if (isOpen) reset({ reason: "" });
  }, [isOpen, reset]);

  if (!isOpen || !orderId) return null;

  const onSubmit = async (values: CancelOrderFormValues) => {
    await onConfirm(values.reason);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Xác nhận hủy đơn hàng #${shortCode || orderId}`}
      size="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="rounded-lg border border-amber-500/20 bg-amber-500/10 p-3 text-xs text-amber-300">
          ⚠️ <strong>Lưu ý:</strong> Khi hủy đơn hàng, hệ thống sẽ tự động hoàn trả số lượng hàng về kho và hoàn lại lượt sử dụng mã giảm giá (nếu có).
        </div>

        <Textarea
          label="Lý do hủy đơn"
          required
          rows={3}
          placeholder="Ví dụ: Khách gọi yêu cầu hủy, sản phẩm trong kho bị lỗi..."
          error={errors.reason?.message}
          {...register("reason")}
        />

        <div className="flex justify-end gap-2.5 pt-2">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Đóng
          </Button>
          <Button type="submit" variant="danger" loading={isSubmitting}>
            Xác nhận hủy đơn
          </Button>
        </div>
      </form>
    </Modal>
  );
}
