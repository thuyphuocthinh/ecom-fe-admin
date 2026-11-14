import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Icon } from "@/components/common/Icon";
import { Button, Input, ConfirmDialog, Image, ImageUpload } from "@/components/ui";
import { formatCurrency } from "@/utils/format";
import {
  skuFormSchema,
  skuPriceSchema,
  type SkuFormValues,
  type SkuPriceFormValues,
} from "../schemas/product.schema";
import { describeAttributes } from "../utils/attributes";
import { SkuAttributesEditor } from "./SkuAttributesEditor";
import { SkuImagePickerModal } from "./SkuImagePickerModal";
import { productService } from "../services/product.service";
import type {
  Product,
  Sku,
  SkuFormData,
  SkuPriceChange,
} from "../types/product.types";

export interface SkuDialogProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  /** Resolves to true when the SKU was added (the form is cleared), false when it was refused (the form is kept) */
  onAddSku: (productId: string, data: SkuFormData) => Promise<boolean> | boolean;
  /** Resolves to true when the price was saved (the editor closes), false when it was refused */
  onUpdateSkuPrice: (
    productId: string,
    skuId: string,
    change: SkuPriceChange,
  ) => Promise<boolean> | boolean;
  /** Resolves to true when the SKU image was updated */
  onUpdateSkuImage?: (
    productId: string,
    skuId: string,
    imageUrl: string | null,
  ) => Promise<boolean> | boolean;
  onDeleteSku: (productId: string, skuId: string) => Promise<void> | void;
  isPending?: boolean;
  onUploadImage?: (file: File) => Promise<{ url: string }>;
}

const EMPTY_NEW_SKU: SkuFormValues = {
  skuCode: "",
  price: undefined as unknown as number,
  compareAtPrice: undefined,
  barcode: "",
  imageUrl: "",
  attributes: [],
};

interface SkuPriceEditorProps {
  sku: Sku;
  onSave: (change: SkuPriceChange) => Promise<boolean> | boolean;
  onCancel: () => void;
}

/** The price and the crossed-out price of one SKU, edited in its table row. */
function SkuPriceEditor({ sku, onSave, onCancel }: SkuPriceEditorProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SkuPriceFormValues>({
    resolver: zodResolver(skuPriceSchema),
    defaultValues: {
      price: sku.price,
      compareAtPrice: sku.compareAtPrice ?? undefined,
    },
  });

  const save = async (values: SkuPriceFormValues) => {
    const hasCompare =
      typeof values.compareAtPrice === "number" && !Number.isNaN(values.compareAtPrice);
    await onSave({
      price: values.price,
      compareAtPrice: hasCompare ? (values.compareAtPrice as number) : null,
    });
  };

  return (
    <form
      onSubmit={handleSubmit(save)}
      noValidate
      className="inline-flex items-center gap-1.5 justify-end"
    >
      <div className="flex flex-col text-left">
        <Input
          type="number"
          min="1"
          autoFocus
          aria-label={`Giá bán của ${sku.skuCode}`}
          placeholder="Giá bán"
          error={errors.price?.message}
          className="w-28 !h-7 px-2 text-right text-xs font-semibold"
          containerClassName="w-auto inline-block"
          {...register("price", { valueAsNumber: true })}
        />
      </div>
      <div className="flex flex-col text-left">
        <Input
          type="number"
          min="1"
          aria-label={`Giá gốc của ${sku.skuCode}`}
          placeholder="Giá gốc"
          error={errors.compareAtPrice?.message}
          className="w-28 !h-7 px-2 text-right text-xs"
          containerClassName="w-auto inline-block"
          {...register("compareAtPrice", { valueAsNumber: true })}
        />
      </div>
      <Button type="submit" size="sm" variant="primary" className="!h-7 !px-2.5 text-xs">
        Lưu
      </Button>
      <Button
        type="button"
        size="sm"
        variant="secondary"
        onClick={onCancel}
        className="!h-7 !px-2.5 text-xs"
      >
        Hủy
      </Button>
    </form>
  );
}

export function SkuDialog({
  isOpen,
  onClose,
  product,
  onAddSku,
  onUpdateSkuPrice,
  onUpdateSkuImage,
  onDeleteSku,
  isPending = false,
  onUploadImage,
}: SkuDialogProps) {
  const [skuToDelete, setSkuToDelete] = useState<{ id: string; code: string } | null>(null);
  const [editingSkuId, setEditingSkuId] = useState<string | null>(null);
  // SKU selected for quick image change
  const [selectedSkuForImage, setSelectedSkuForImage] = useState<Sku | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SkuFormValues>({
    resolver: zodResolver(skuFormSchema),
    mode: "onTouched",
    defaultValues: EMPTY_NEW_SKU,
  });

  useEffect(() => {
    if (isOpen) {
      reset(EMPTY_NEW_SKU);
      setEditingSkuId(null);
      setSelectedSkuForImage(null);
    }
  }, [isOpen, product, reset]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (selectedSkuForImage) {
          setSelectedSkuForImage(null);
        } else if (editingSkuId) {
          setEditingSkuId(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, editingSkuId, selectedSkuForImage]);

  if (!isOpen || !product) return null;

  const uploadHandler = onUploadImage || ((file: File) => productService.uploadImage(file));

  const handleCreateSku = async (data: SkuFormValues) => {
    const hasCompare =
      typeof data.compareAtPrice === "number" && !Number.isNaN(data.compareAtPrice);

    const added = await onAddSku(product.id, {
      skuCode: data.skuCode.trim().toUpperCase(),
      price: data.price,
      compareAtPrice: hasCompare ? data.compareAtPrice : undefined,
      barcode: data.barcode?.trim() || undefined,
      imageUrl: data.imageUrl?.trim() || undefined,
      attributes: data.attributes,
    });

    if (added) reset(EMPTY_NEW_SKU);
  };

  const handleSavePrice = async (skuId: string, change: SkuPriceChange) => {
    const saved = await onUpdateSkuPrice(product.id, skuId, change);
    if (saved) setEditingSkuId(null);
    return saved;
  };

  const handleSaveSkuImage = async (imageUrl: string | null) => {
    if (!selectedSkuForImage) return;
    if (onUpdateSkuImage) {
      await onUpdateSkuImage(product.id, selectedSkuForImage.id, imageUrl);
    }
    setSelectedSkuForImage(null);
  };

  const handleConfirmDeleteSku = async () => {
    if (!skuToDelete) return;
    await onDeleteSku(product.id, skuToDelete.id);
    setSkuToDelete(null);
  };

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="skuDialogTitle"
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs"
        onClick={onClose}
      >
        <div
          className="w-full max-w-5xl max-h-[calc(100dvh-2rem)] bg-[var(--surface)] text-[var(--fg)] border border-[var(--line)] rounded-xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="px-5 h-14 shrink-0 flex items-center justify-between border-b border-[var(--line)] bg-[var(--surface)]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[var(--subtle)] flex items-center justify-center text-[var(--fg)] border border-[var(--line)] shrink-0">
                <Icon name="inventory" size={16} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 id="skuDialogTitle" className="text-sm font-semibold truncate tracking-tight text-[var(--fg)]">
                    Biến thể · {product.name}
                  </h2>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[var(--subtle)] text-[var(--muted)] border border-[var(--line)] shrink-0">
                    {product.skus.length} biến thể
                  </span>
                </div>
                <p className="text-[11px] text-[var(--muted)] truncate">
                  Bấm vào ảnh biến thể để đổi ảnh từ thư viện sản phẩm hoặc tải mới
                </p>
              </div>
            </div>
            <Button
              variant="icon"
              size="sm"
              onClick={onClose}
              aria-label="Đóng"
              className="text-[var(--muted)] hover:text-[var(--fg)] hover:bg-[var(--subtle)] shrink-0"
            >
              <Icon name="x" size={16} />
            </Button>
          </div>

          {/* Content Area */}
          <div className="overflow-y-auto flex-1 flex flex-col min-h-0">
            {/* SKU Table Container */}
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left text-xs min-w-[700px] border-collapse">
                <thead>
                  <tr className="border-b border-[var(--line)] bg-[var(--surface-subtle)] text-[var(--muted)] select-none">
                    <th className="py-2.5 px-4 font-semibold uppercase tracking-wider text-[11px] w-16 text-center">
                      Ảnh
                    </th>
                    <th className="py-2.5 px-4 font-semibold uppercase tracking-wider text-[11px] w-48">
                      Mã SKU
                    </th>
                    <th className="py-2.5 px-4 font-semibold uppercase tracking-wider text-[11px]">
                      Thuộc tính
                    </th>
                    <th className="py-2.5 px-4 font-semibold uppercase tracking-wider text-[11px] text-right w-36">
                      Giá bán
                    </th>
                    <th className="py-2.5 px-4 font-semibold uppercase tracking-wider text-[11px] text-right w-36">
                      Giá gốc
                    </th>
                    <th className="py-2.5 px-4 font-semibold uppercase tracking-wider text-[11px] text-right w-28">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)] bg-[var(--surface)]">
                  {product.skus.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-[var(--muted)]">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <Icon name="inventory" size={24} className="text-[var(--muted)] opacity-50" />
                          <span>Sản phẩm chưa có biến thể nào. Hãy thêm biến thể đầu tiên bên dưới.</span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    product.skus.map((s) => {
                      const isEditing = editingSkuId === s.id;
                      const hasDiscount =
                        s.compareAtPrice && s.compareAtPrice > s.price;
                      const discountPercent = hasDiscount
                        ? Math.round(((s.compareAtPrice! - s.price) / s.compareAtPrice!) * 100)
                        : 0;

                      return (
                        <tr
                          key={s.id}
                          className="hover:bg-[var(--surface-subtle)]/60 transition-colors group"
                        >
                          {/* Column 1: Image (Interactive to change photo) */}
                          <td className="py-2 px-4 text-center">
                            <Button
                              type="button"
                              variant="ghost"
                              onClick={() => setSelectedSkuForImage(s)}
                              title="Bấm để đổi ảnh cho biến thể này"
                              aria-label={`Đổi ảnh biến thể ${s.skuCode}`}
                              className="relative !w-11 !h-11 !p-0 rounded-lg overflow-hidden border border-[var(--line)] hover:border-[var(--brand)] transition-all bg-[var(--subtle)] group/img mx-auto"
                            >
                              <Image
                                src={s.imageUrl}
                                alt={s.skuCode}
                                width={44}
                                height={44}
                                className="w-full h-full object-cover transition-transform duration-150 group-hover/img:scale-105"
                              />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center text-white">
                                <Icon name="sparkles" size={13} />
                              </div>
                            </Button>
                          </td>

                          {/* Column 2: SKU Code & Barcode */}
                          <td className="py-2.5 px-4">
                            <div className="flex flex-col">
                              <span className="font-mono font-semibold text-xs text-[var(--fg)] tracking-tight">
                                {s.skuCode}
                              </span>
                              {s.barcode && (
                                <span className="text-[10px] text-[var(--muted)] font-mono tracking-tight">
                                  BC: {s.barcode}
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Column 3: Attributes */}
                          <td className="py-2.5 px-4">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-[var(--subtle)] text-[var(--fg)] border border-[var(--line)]">
                              {describeAttributes(s.attributes) || "—"}
                            </span>
                          </td>

                          {/* Prices (inline edit) */}
                          {isEditing ? (
                            <td colSpan={2} className="py-2.5 px-4 text-right">
                              <SkuPriceEditor
                                sku={s}
                                onSave={(change) => handleSavePrice(s.id, change)}
                                onCancel={() => setEditingSkuId(null)}
                              />
                            </td>
                          ) : (
                            <>
                              <td className="py-2.5 px-4 text-right tabular-nums">
                                <span className="font-semibold text-xs text-[var(--fg)]">
                                  {formatCurrency(s.price)}
                                </span>
                              </td>
                              <td className="py-2.5 px-4 text-right tabular-nums">
                                {s.compareAtPrice ? (
                                  <div className="inline-flex items-center justify-end gap-1.5">
                                    <span className="line-through text-[var(--muted)] text-xs">
                                      {formatCurrency(s.compareAtPrice)}
                                    </span>
                                    {hasDiscount && (
                                      <span className="px-1 py-0.2 rounded text-[10px] font-bold bg-[var(--good)]/10 text-[var(--good)]">
                                        -{discountPercent}%
                                      </span>
                                    )}
                                  </div>
                                ) : (
                                  <span className="text-[var(--muted)]">—</span>
                                )}
                              </td>
                            </>
                          )}

                          {/* Actions */}
                          <td className="py-2.5 px-4 text-right whitespace-nowrap">
                            {!isEditing && (
                              <div className="inline-flex items-center gap-1 justify-end">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setEditingSkuId(s.id)}
                                  className="!h-7 text-xs font-medium hover:bg-[var(--subtle)]"
                                >
                                  Sửa giá
                                </Button>
                                <Button
                                  size="sm"
                                  variant="icon"
                                  onClick={() => setSkuToDelete({ id: s.id, code: s.skuCode })}
                                  aria-label={`Xóa biến thể ${s.skuCode}`}
                                  className="!w-7 !h-7 text-[var(--bad)] hover:bg-[var(--bad-bg)] hover:text-[var(--bad)]"
                                >
                                  <Icon name="trash" size={13} />
                                </Button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Dedicated "Thêm biến thể mới" Form Section */}
            <form
              onSubmit={handleSubmit(handleCreateSku)}
              noValidate
              className="p-5 border-t border-[var(--line)] bg-[var(--surface-subtle)]/40 shrink-0 space-y-4"
            >
              <div className="flex items-center justify-between pb-1 border-b border-[var(--line)]">
                <div className="flex items-center gap-2">
                  <Icon name="plus" size={14} className="text-[var(--brand)]" />
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--fg)]">
                    Thêm biến thể mới
                  </h3>
                </div>
                <span className="text-[11px] text-[var(--muted)]">
                  Điền thông tin và thuộc tính biến thể
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-5 items-start">
                {/* SKU Image Dropzone */}
                <div className="w-full sm:w-44 shrink-0">
                  <Controller
                    control={control}
                    name="imageUrl"
                    render={({ field }) => (
                      <ImageUpload
                        label="Ảnh biến thể"
                        value={field.value}
                        onChange={field.onChange}
                        onUpload={uploadHandler}
                        disabled={isPending}
                        className="w-full"
                      />
                    )}
                  />
                </div>

                {/* Form Inputs Grid */}
                <div className="flex-1 w-full space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-start">
                    <Input
                      id="nSkuCode"
                      label="Mã SKU"
                      required
                      placeholder="AO-OXF-XL"
                      className="font-mono uppercase font-semibold"
                      error={errors.skuCode?.message}
                      {...register("skuCode")}
                    />

                    <Input
                      id="nSkuPrice"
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
                      id="nSkuCompare"
                      type="number"
                      min="1"
                      label="Giá gốc (₫)"
                      placeholder="450000"
                      className="tabular-nums"
                      error={errors.compareAtPrice?.message}
                      {...register("compareAtPrice", { valueAsNumber: true })}
                    />

                    <Input
                      id="nSkuBarcode"
                      label="Mã vạch"
                      placeholder="893000…"
                      className="font-mono"
                      error={errors.barcode?.message}
                      {...register("barcode")}
                    />
                  </div>

                  <Controller
                    control={control}
                    name="attributes"
                    render={({ field }) => (
                      <SkuAttributesEditor
                        idPrefix="nSku"
                        value={field.value}
                        onChange={field.onChange}
                        errors={errors.attributes}
                      />
                    )}
                  />
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <Button
                  type="submit"
                  variant="primary"
                  disabled={isPending}
                  className="h-8 px-4 font-medium"
                >
                  Thêm biến thể
                </Button>
              </div>
            </form>
          </div>
        </div>

        {/* Delete SKU Confirmation Dialog */}
        <ConfirmDialog
          isOpen={Boolean(skuToDelete)}
          onClose={() => setSkuToDelete(null)}
          onConfirm={handleConfirmDeleteSku}
          variant="delete"
          title="Xác nhận xóa biến thể?"
          confirmText="Xác nhận xóa"
          isLoading={isPending}
          description={
            skuToDelete ? (
              <>
                Xóa biến thể{" "}
                <strong className="font-mono text-[var(--accent)]">
                  {skuToDelete.code}
                </strong>
                ? Biến thể sẽ bị gỡ khỏi sản phẩm và không thể hoàn tác.
              </>
            ) : undefined
          }
        />
      </div>

      {/* Quick Image Picker Modal */}
      {Boolean(selectedSkuForImage) && (
        <SkuImagePickerModal
          isOpen={Boolean(selectedSkuForImage)}
          onClose={() => setSelectedSkuForImage(null)}
          product={product}
          sku={selectedSkuForImage}
          onSelectImage={handleSaveSkuImage}
          onUploadImage={uploadHandler}
          isSubmitting={isPending}
        />
      )}
    </>
  );
}
