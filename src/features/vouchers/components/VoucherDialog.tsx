import { useEffect } from "react";
import { useForm, useWatch, type Control } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Input, Select, Textarea } from "@/components/ui";
import { Icon } from "@/components/common/Icon";
import { formatCurrency } from "@/utils/format";
import {
  voucherFormSchema,
  type VoucherFormValues,
} from "../schemas/voucher.schema";
import type { Voucher } from "../types/voucher.types";

export interface VoucherDialogProps {
  isOpen: boolean;
  onClose: () => void;
  voucher?: Voucher | null;
  onSubmit: (data: VoucherFormValues) => void;
  isSubmitting?: boolean;
}

function generateRandomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let random = "";
  for (let i = 0; i < 4; i++) {
    random += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `PROMO-${random}`;
}

interface LiveVoucherPreviewCardProps {
  control: Control<VoucherFormValues>;
}

function LiveVoucherPreviewCard({ control }: LiveVoucherPreviewCardProps) {
  const code = useWatch({ control, name: "code" });
  const name = useWatch({ control, name: "name" });
  const discountType = useWatch({ control, name: "discountType" });
  const discountValue = useWatch({ control, name: "discountValue" });
  const maxDiscountAmount = useWatch({ control, name: "maxDiscountAmount" });
  const minOrderValue = useWatch({ control, name: "minOrderValue" });
  const endDate = useWatch({ control, name: "endDate" });

  return (
    <div className="md:col-span-5 bg-[var(--subtle)]/50 border border-[var(--line)] rounded-xl p-4 space-y-3">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--muted)]">
        <Icon name="sparkles" size={14} className="text-[var(--accent)]" />
        <span>Xem trước thẻ Voucher</span>
      </div>

      {/* Simulated Customer Voucher Ticket */}
      <div className="rounded-xl border-2 border-dashed border-[var(--line-strong)] bg-[var(--surface)] p-4 shadow-sm relative overflow-hidden space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent-text)]">
              {discountType === "PERCENTAGE"
                ? `Giảm ${discountValue || 0}%`
                : discountType === "FREE_SHIPPING"
                  ? "Freeship"
                  : `Giảm ${formatCurrency(discountValue || 0)}`}
            </span>
            <h3 className="font-bold text-sm text-[var(--fg)] mt-1 line-clamp-1">
              {name || "Tên chiến dịch khuyến mãi"}
            </h3>
          </div>
          <div className="w-8 h-8 rounded-full bg-[var(--subtle)] flex items-center justify-center shrink-0 text-[var(--accent)]">
            <Icon name="ticket" size={16} />
          </div>
        </div>

        <div className="space-y-1 text-xs text-[var(--muted)] border-t border-[var(--line)] pt-2.5">
          <p className="flex items-center justify-between">
            <span>Đơn tối thiểu:</span>
            <strong className="text-[var(--fg)] font-medium">
              {formatCurrency(Number(minOrderValue) || 0)}
            </strong>
          </p>
          {discountType === "PERCENTAGE" && Number(maxDiscountAmount) > 0 && (
            <p className="flex items-center justify-between">
              <span>Giảm tối đa:</span>
              <strong className="text-[var(--fg)] font-medium">
                {formatCurrency(Number(maxDiscountAmount))}
              </strong>
            </p>
          )}
          <p className="flex items-center justify-between text-[11px]">
            <span>Hết hạn:</span>
            <span className="text-[var(--fg)] font-medium">
              {endDate || "Chưa xác định"}
            </span>
          </p>
        </div>

        {/* Code box */}
        <div className="rounded-lg bg-[var(--subtle)] p-2 text-center border border-[var(--line)]">
          <span className="text-[10px] text-[var(--muted)] block">Mã voucher</span>
          <span className="font-mono font-bold text-base tracking-widest text-[var(--accent)]">
            {code || "CODE2026"}
          </span>
        </div>
      </div>

      <p className="text-[11px] text-[var(--muted)] leading-relaxed italic">
        * Khách hàng sẽ thấy thẻ voucher này khi lưu mã tại giỏ hàng và trang thanh toán.
      </p>
    </div>
  );
}

export function VoucherDialog({
  isOpen,
  onClose,
  voucher,
  onSubmit,
  isSubmitting = false,
}: VoucherDialogProps) {
  const isEditMode = Boolean(voucher);

  const defaultValues: VoucherFormValues = {
    code: "",
    name: "",
    description: "",
    discountType: "PERCENTAGE",
    discountValue: 10,
    maxDiscountAmount: 50000,
    minOrderValue: 100000,
    usageLimit: 100,
    usagePerUser: 1,
    startDate: new Date().toISOString().split("T")[0],
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0],
    scope: "ALL",
  };

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors },
  } = useForm<VoucherFormValues>({
    resolver: zodResolver(voucherFormSchema),
    defaultValues,
  });

  // Watch only discountType in parent form for conditional input rendering
  const watchedDiscountType = useWatch({ control, name: "discountType" });

  // Escape key handler
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  useEffect(() => {
    if (isOpen) {
      if (voucher) {
        reset({
          code: voucher.code,
          name: voucher.name,
          description: voucher.description || "",
          discountType: voucher.discountType,
          discountValue: voucher.discountValue,
          maxDiscountAmount: voucher.maxDiscountAmount || 0,
          minOrderValue: voucher.minOrderValue,
          usageLimit: voucher.usageLimit,
          usagePerUser: voucher.usagePerUser,
          startDate: voucher.startDate.split("T")[0],
          endDate: voucher.endDate.split("T")[0],
          scope: voucher.scope,
        });
      } else {
        reset({
          ...defaultValues,
          code: generateRandomCode(),
        });
      }
    }
  }, [isOpen, voucher, reset]);

  if (!isOpen) return null;

  const handleGenerateCode = () => {
    setValue("code", generateRandomCode(), { shouldValidate: true });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Modal Card */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="voucher-dialog-title"
        className="relative w-full max-w-3xl rounded-xl border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--fg)] shadow-2xl z-10 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 h-13 border-b border-[var(--line)] bg-[var(--subtle)]/30">
          <div>
            <h2
              id="voucher-dialog-title"
              className="text-sm font-semibold text-[var(--fg)] tracking-tight"
            >
              {isEditMode ? "Chỉnh sửa Voucher" : "Tạo Voucher mới"}
            </h2>
            <p className="text-[11px] text-[var(--muted)]">
              {isEditMode
                ? `Cập nhật thông số mã khuyến mãi ${voucher?.code}`
                : "Thiết lập mã giảm giá và các điều kiện kích cầu mua sắm"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--muted)] hover:text-[var(--fg)] hover:bg-[var(--subtle)] cursor-pointer transition-colors"
          >
            <Icon name="x" size={16} />
          </button>
        </div>

        {/* Form Body with Live Preview */}
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="p-5 max-h-[75vh] overflow-y-auto space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
              {/* Left Column: Form Inputs (7 cols) */}
              <div className="md:col-span-7 space-y-4">
                {/* Voucher Code */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor="voucher-code"
                      className="block text-xs font-semibold text-[var(--fg)]"
                    >
                      Mã Voucher <span className="text-[var(--bad)]">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={handleGenerateCode}
                      className="text-[11px] font-medium text-[var(--accent)] hover:underline cursor-pointer flex items-center gap-1"
                    >
                      <Icon name="sparkles" size={11} />
                      <span>Tạo mã ngẫu nhiên</span>
                    </button>
                  </div>
                  <Input
                    id="voucher-code"
                    type="text"
                    placeholder="VD: SUMMER2026"
                    className="font-mono uppercase font-bold tracking-wider"
                    autoFocus
                    error={errors.code?.message}
                    {...register("code", {
                      onChange: (e) => {
                        e.target.value = e.target.value.toUpperCase();
                      },
                    })}
                  />
                </div>

                {/* Campaign Name */}
                <div>
                  <label
                    htmlFor="voucher-name"
                    className="block text-xs font-semibold text-[var(--fg)] mb-1"
                  >
                    Tên chiến dịch <span className="text-[var(--bad)]">*</span>
                  </label>
                  <Input
                    id="voucher-name"
                    type="text"
                    placeholder="VD: Chào hè rực rỡ 2026"
                    error={errors.name?.message}
                    {...register("name")}
                  />
                </div>

                {/* Description */}
                <div>
                  <label
                    htmlFor="voucher-description"
                    className="block text-xs font-semibold text-[var(--fg)] mb-1"
                  >
                    Mô tả chiến dịch
                  </label>
                  <Textarea
                    id="voucher-description"
                    rows={2}
                    placeholder="Ghi chú điều kiện hoặc mục tiêu chiến dịch…"
                    error={errors.description?.message}
                    {...register("description")}
                  />
                </div>

                {/* Discount Type & Value */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="voucher-type"
                      className="block text-xs font-semibold text-[var(--fg)] mb-1"
                    >
                      Hình thức giảm giá
                    </label>
                    <Select
                      id="voucher-type"
                      options={[
                        { value: "PERCENTAGE", label: "Giảm theo phần trăm (%)" },
                        { value: "FIXED_AMOUNT", label: "Giảm số tiền cố định (₫)" },
                        { value: "FREE_SHIPPING", label: "Miễn phí vận chuyển" },
                      ]}
                      error={errors.discountType?.message}
                      {...register("discountType")}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="voucher-value"
                      className="block text-xs font-semibold text-[var(--fg)] mb-1"
                    >
                      Mức giảm <span className="text-[var(--bad)]">*</span>
                    </label>
                    <Input
                      id="voucher-value"
                      type="number"
                      placeholder={watchedDiscountType === "PERCENTAGE" ? "15" : "50000"}
                      error={errors.discountValue?.message}
                      {...register("discountValue", { valueAsNumber: true })}
                    />
                  </div>
                </div>

                {/* Conditional Max Discount (Only for PERCENTAGE) */}
                {watchedDiscountType === "PERCENTAGE" && (
                  <div>
                    <label
                      htmlFor="voucher-max-discount"
                      className="block text-xs font-semibold text-[var(--fg)] mb-1"
                    >
                      Mức giảm tối đa (₫)
                    </label>
                    <Input
                      id="voucher-max-discount"
                      type="number"
                      placeholder="VD: 50000 (Để trống nếu không giới hạn)"
                      error={errors.maxDiscountAmount?.message}
                      {...register("maxDiscountAmount", {
                        valueAsNumber: true,
                        setValueAs: (v) =>
                          v === "" || v === undefined || Number.isNaN(Number(v))
                            ? undefined
                            : Number(v),
                      })}
                    />
                  </div>
                )}

                {/* Minimum Order Value */}
                <div>
                  <label
                    htmlFor="voucher-min-order"
                    className="block text-xs font-semibold text-[var(--fg)] mb-1"
                  >
                    Giá trị đơn tối thiểu (₫)
                  </label>
                  <Input
                    id="voucher-min-order"
                    type="number"
                    placeholder="VD: 200000 (Đơn từ 200k)"
                    error={errors.minOrderValue?.message}
                    {...register("minOrderValue", { valueAsNumber: true })}
                  />
                </div>

                {/* Limits */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="voucher-limit"
                      className="block text-xs font-semibold text-[var(--fg)] mb-1"
                    >
                      Tổng lượt phát hành
                    </label>
                    <Input
                      id="voucher-limit"
                      type="number"
                      placeholder="100"
                      error={errors.usageLimit?.message}
                      {...register("usageLimit", { valueAsNumber: true })}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="voucher-per-user"
                      className="block text-xs font-semibold text-[var(--fg)] mb-1"
                    >
                      Lượt dùng mỗi khách
                    </label>
                    <Input
                      id="voucher-per-user"
                      type="number"
                      placeholder="1"
                      error={errors.usagePerUser?.message}
                      {...register("usagePerUser", { valueAsNumber: true })}
                    />
                  </div>
                </div>

                {/* Dates */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="voucher-start-date"
                      className="block text-xs font-semibold text-[var(--fg)] mb-1"
                    >
                      Ngày bắt đầu
                    </label>
                    <Input
                      id="voucher-start-date"
                      type="date"
                      error={errors.startDate?.message}
                      {...register("startDate")}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="voucher-end-date"
                      className="block text-xs font-semibold text-[var(--fg)] mb-1"
                    >
                      Ngày kết thúc
                    </label>
                    <Input
                      id="voucher-end-date"
                      type="date"
                      error={errors.endDate?.message}
                      {...register("endDate")}
                    />
                  </div>
                </div>
              </div>

              {/* Right Column: Live Voucher Preview Card (5 cols) */}
              <LiveVoucherPreviewCard control={control} />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2 px-5 h-12 border-t border-[var(--line)] bg-[var(--subtle)]/40">
            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
              disabled={isSubmitting}
              className="cursor-pointer"
            >
              Hủy bỏ
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={isSubmitting}
              className="cursor-pointer"
            >
              {isEditMode ? "Lưu thay đổi" : "Tạo voucher"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
