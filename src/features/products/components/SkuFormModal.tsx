import { useState, useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Icon } from "@/components/common/Icon";
import { Button, Input, Image } from "@/components/ui";
import { skuFormSchema, type SkuFormValues } from "../schemas/product.schema";
import { SkuAttributesEditor } from "./SkuAttributesEditor";
import { SkuImagePickerModal } from "./SkuImagePickerModal";
import type { Product, Sku, SkuFormData } from "../types/product.types";

export interface SkuFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product;
  onSubmit: (data: SkuFormData) => Promise<boolean> | boolean;
  isSubmitting?: boolean;
  onUploadImage?: (file: File) => Promise<{ url: string }>;
}

const EMPTY_FORM: SkuFormValues = {
  skuCode: "",
  price: undefined as unknown as number,
  compareAtPrice: undefined,
  barcode: "",
  imageUrl: "",
  attributes: [],
};

export function SkuFormModal({
  isOpen,
  onClose,
  product,
  onSubmit,
  isSubmitting = false,
  onUploadImage,
}: SkuFormModalProps) {
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<SkuFormValues>({
    resolver: zodResolver(skuFormSchema),
    mode: "onTouched",
    defaultValues: EMPTY_FORM,
  });

  const watchImageUrl = watch("imageUrl");

  useEffect(() => {
    if (isOpen) {
      reset(EMPTY_FORM);
    }
  }, [isOpen, reset]);

  if (!isOpen) return null;

  const onFormSubmit = async (data: SkuFormValues) => {
    const hasCompare =
      typeof data.compareAtPrice === "number" && !Number.isNaN(data.compareAtPrice);

    const success = await onSubmit({
      skuCode: data.skuCode.trim().toUpperCase(),
      price: data.price,
      compareAtPrice: hasCompare ? data.compareAtPrice : undefined,
      barcode: data.barcode?.trim() || undefined,
      imageUrl: data.imageUrl?.trim() || undefined,
      attributes: data.attributes,
    });

    if (success) {
      onClose();
    }
  };

  // Virtual SKU representation for SkuImagePickerModal
  const virtualSku: Sku = {
    id: "new",
    skuCode: watch("skuCode") || "Biến thể mới",
    price: watch("price") || 0,
    imageUrl: watchImageUrl,
    attributes: {},
  };

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="skuFormModalTitle"
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs"
        onClick={onClose}
      >
        <div
          className="w-full max-w-xl bg-[var(--surface)] text-[var(--fg)] border border-[var(--line)] rounded-xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="px-5 h-14 shrink-0 flex items-center justify-between border-b border-[var(--line)] bg-[var(--surface)]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[var(--subtle)] flex items-center justify-center text-[var(--fg)] border border-[var(--line)]">
                <Icon name="plus" size={16} />
              </div>
              <div>
                <h2 id="skuFormModalTitle" className="text-sm font-semibold tracking-tight">
                  Thêm biến thể mới
                </h2>
                <p className="text-[11px] text-[var(--muted)]">
                  Sản phẩm: {product.name}
                </p>
              </div>
            </div>
            <Button
              variant="icon"
              size="sm"
              onClick={onClose}
              aria-label="Đóng"
              className="text-[var(--muted)] hover:text-[var(--fg)]"
            >
              <Icon name="x" size={16} />
            </Button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onFormSubmit)} noValidate className="flex flex-col min-h-0 flex-1">
            <div className="p-5 space-y-4 overflow-y-auto max-h-[calc(85vh-8rem)]">
              {/* Image Picker Section */}
              <div className="flex items-center gap-3.5 p-3 rounded-lg border border-[var(--line)] bg-[var(--surface-subtle)]/40">
                <div className="w-14 h-14 rounded-lg overflow-hidden border border-[var(--line)] bg-[var(--subtle)] shrink-0 flex items-center justify-center shadow-xs">
                  <Image
                    src={watchImageUrl}
                    alt="Ảnh biến thể"
                    width={56}
                    height={56}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="block text-xs font-semibold text-[var(--fg)]">
                    Ảnh đại diện biến thể
                  </span>
                  <span className="block text-[11px] text-[var(--muted)] truncate">
                    {watchImageUrl ? "Đã chọn ảnh" : "Chưa có ảnh (sẽ dùng ảnh sản phẩm)"}
                  </span>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setIsPickerOpen(true)}
                  className="text-xs shrink-0"
                >
                  <Icon name="sparkles" size={13} className="mr-1" />
                  {watchImageUrl ? "Đổi ảnh" : "Chọn ảnh"}
                </Button>
              </div>

              {/* Grid 4 Inputs */}
              <div className="grid grid-cols-2 gap-3">
                <Input
                  id="mSkuCode"
                  label="Mã SKU"
                  required
                  placeholder="AO-OXF-XL"
                  className="font-mono uppercase font-semibold"
                  containerClassName="col-span-2"
                  error={errors.skuCode?.message}
                  {...register("skuCode")}
                />

                <Input
                  id="mSkuPrice"
                  type="number"
                  min="1"
                  label="Giá bán (₫)"
                  required
                  placeholder="350000"
                  className="tabular-nums font-semibold"
                  error={errors.price?.message}
                  {...register("price", { valueAsNumber: true })}
                />

                <Input
                  id="mSkuCompare"
                  type="number"
                  min="1"
                  label="Giá gốc (₫)"
                  placeholder="450000"
                  className="tabular-nums"
                  error={errors.compareAtPrice?.message}
                  {...register("compareAtPrice", { valueAsNumber: true })}
                />

                <Input
                  id="mSkuBarcode"
                  label="Mã vạch (Barcode)"
                  placeholder="893000…"
                  className="font-mono"
                  containerClassName="col-span-2"
                  error={errors.barcode?.message}
                  {...register("barcode")}
                />
              </div>

              {/* Attributes Editor */}
              <div className="pt-2 border-t border-[var(--line)]">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--muted)] mb-2">
                  Thuộc tính biến thể (Màu sắc, Kích cỡ...)
                </label>
                <Controller
                  control={control}
                  name="attributes"
                  render={({ field }) => (
                    <SkuAttributesEditor
                      idPrefix="mSku"
                      value={field.value}
                      onChange={field.onChange}
                      errors={errors.attributes}
                    />
                  )}
                />
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-3 border-t border-[var(--line)] flex items-center justify-end gap-2 bg-[var(--surface-subtle)]/50 shrink-0">
              <Button
                type="button"
                variant="secondary"
                onClick={onClose}
                disabled={isSubmitting}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Đang thêm…" : "Thêm biến thể"}
              </Button>
            </div>
          </form>
        </div>
      </div>

      {/* SkuImagePickerModal */}
      {isPickerOpen && (
        <SkuImagePickerModal
          isOpen={isPickerOpen}
          onClose={() => setIsPickerOpen(false)}
          product={product}
          sku={virtualSku}
          onSelectImage={(url) => {
            setValue("imageUrl", url || "", { shouldDirty: true, shouldValidate: true });
          }}
          onUploadImage={onUploadImage}
          isSubmitting={isSubmitting}
        />
      )}
    </>
  );
}
