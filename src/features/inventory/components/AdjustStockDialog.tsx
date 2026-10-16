import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Icon } from "@/components/common/Icon";
import { Button, Input } from "@/components/ui";
import {
  createAdjustStockSchema,
  type AdjustStockFormValues,
} from "../schemas/adjust-stock.schema";
import type { InventoryItem } from "../types/inventory.types";

export interface AdjustStockDialogProps {
  isOpen: boolean;
  onClose: () => void;
  item: InventoryItem | null;
  onConfirm: (totalStock: number) => Promise<void> | void;
  isPending?: boolean;
}

export function AdjustStockDialog({
  isOpen,
  onClose,
  item,
  onConfirm,
  isPending = false,
}: AdjustStockDialogProps) {
  const reserved = item?.reserved ?? 0;
  const currentTotal = item?.totalStock ?? 0;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AdjustStockFormValues>({
    resolver: zodResolver(createAdjustStockSchema(reserved)),
    values: {
      totalStock: currentTotal,
    },
  });

  useEffect(() => {
    if (isOpen && item) {
      reset({ totalStock: item.totalStock });
    }
  }, [isOpen, item, reset]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !item) return null;

  const onSubmit = async (values: AdjustStockFormValues) => {
    await onConfirm(values.totalStock);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="adjustStockTitle"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] bg-[var(--surface)] text-[var(--fg)] border border-[var(--line)] rounded-xl shadow-xl overflow-hidden animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 h-12 flex items-center justify-between border-b border-[var(--line)]">
          <h2 id="adjustStockTitle" className="text-sm font-semibold truncate">
            Điều chỉnh tồn kho {item.skuCode}
          </h2>
          <button
            type="button"
            className="w-7 h-7 rounded-md inline-flex items-center justify-center text-[var(--muted)] hover:bg-[var(--subtle)] hover:text-[var(--fg)] cursor-pointer"
            onClick={onClose}
            aria-label="Đóng"
          >
            <Icon name="x" size={16} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="p-5 space-y-4">
            <div>
              <p className="text-xs text-[var(--muted)]">
                Sản phẩm: <span className="font-medium text-[var(--fg)]">{item.productName}</span>
              </p>
              <p className="text-xs text-[var(--muted)] mt-1">
                Đang giữ chỗ <span className="font-semibold text-[var(--fg)]">{item.reserved}</span> sản phẩm nên tồn kho không thể thấp hơn số này.
              </p>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="totalStock"
                className="block text-[13px] font-medium text-[var(--fg)]"
              >
                Tổng tồn kho
              </label>
              <Input
                id="totalStock"
                type="number"
                min={item.reserved}
                {...register("totalStock", { valueAsNumber: true })}
                error={errors.totalStock?.message}
                autoFocus
              />
            </div>
          </div>

          {/* Footer */}
          <div className="px-5 py-3 border-t border-[var(--line)] bg-[var(--subtle)]/30 flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onClose}
              disabled={isPending}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={isPending}
            >
              {isPending ? "Đang lưu..." : "Lưu tồn kho"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
