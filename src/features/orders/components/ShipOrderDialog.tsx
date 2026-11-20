import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Modal, Button, Input, Select } from "@/components/ui";
import { formatCurrency } from "@/utils/format";
import type { AdminOrderDetail } from "../types/order.types";
import type { ShipOrderPayload } from "../services/order.service";

const shipOrderSchema = z.object({
  weightInGrams: z
    .number()
    .int("Khối lượng phải là số nguyên")
    .min(50, "Tối thiểu 50g")
    .max(50000, "Tối đa 50kg"),
  length: z.number().int().min(1).max(200).optional(),
  width: z.number().int().min(1).max(200).optional(),
  height: z.number().int().min(1).max(200).optional(),
  note: z.string().max(255).optional(),
  requiredNote: z.enum(["CHOXEMHANGKHONGTHU", "CHOTHUBANG", "KHONGCHOXEMHANG"]),
});

export type ShipOrderFormValues = z.infer<typeof shipOrderSchema>;

export interface ShipOrderDialogProps {
  isOpen: boolean;
  onClose: () => void;
  order: AdminOrderDetail;
  onConfirm: (values: ShipOrderPayload) => Promise<void>;
  isSubmitting?: boolean;
}

export function ShipOrderDialog({
  isOpen,
  onClose,
  order,
  onConfirm,
  isSubmitting = false,
}: ShipOrderDialogProps) {
  const codAmount = order.paymentMethod === "COD" ? order.total : 0;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ShipOrderFormValues>({
    resolver: zodResolver(shipOrderSchema),
    defaultValues: {
      weightInGrams: 500,
      length: 20,
      width: 15,
      height: 10,
      requiredNote: "CHOXEMHANGKHONGTHU",
      note: "",
    },
  });

  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Giao hàng qua GHN - Đơn #${order.shortCode}`}
      size="md"
    >
      <form
        onSubmit={handleSubmit((values) => onConfirm(values))}
        className="space-y-4"
      >
        <div className="rounded-xl border border-[var(--line)] bg-[var(--surface-muted)] p-3 text-xs space-y-1.5">
          <div className="flex justify-between">
            <span className="text-[var(--muted)]">Người nhận:</span>
            <span className="font-semibold text-[var(--fg)]">
              {order.shippingAddress.recipientName} ({order.shippingAddress.phone})
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--muted)]">Địa chỉ:</span>
            <span className="font-medium text-[var(--fg)] text-right max-w-[260px] truncate">
              {order.shippingAddress.street}, {order.shippingAddress.wardName},{" "}
              {order.shippingAddress.provinceName}
            </span>
          </div>
          <div className="flex justify-between border-t border-[var(--line)] pt-1.5">
            <span className="text-[var(--muted)]">Tiền thu hộ (COD):</span>
            <span className="font-bold text-[var(--accent)] tabular-nums">
              {codAmount > 0 ? formatCurrency(codAmount) : "0 ₫ (Đã thanh toán)"}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Khối lượng kiện hàng (gram)"
            type="number"
            required
            error={errors.weightInGrams?.message}
            {...register("weightInGrams", { valueAsNumber: true })}
          />
          <Select
            label="Lưu ý xem hàng"
            required
            options={[
              { value: "CHOXEMHANGKHONGTHU", label: "Cho xem hàng, không cho thử" },
              { value: "CHOTHUBANG", label: "Cho thử hàng" },
              { value: "KHONGCHOXEMHANG", label: "Không cho xem hàng" },
            ]}
            error={errors.requiredNote?.message}
            {...register("requiredNote")}
          />
        </div>

        <Input
          label="Ghi chú thêm cho bưu tá (nếu có)"
          placeholder="Ví dụ: Gọi trước khi giao, hàng dễ vỡ..."
          error={errors.note?.message}
          {...register("note")}
        />

        <div className="flex justify-end gap-2.5 pt-2">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Hủy
          </Button>
          <Button type="submit" variant="primary" loading={isSubmitting}>
            Đẩy đơn sang GHN
          </Button>
        </div>
      </form>
    </Modal>
  );
}
