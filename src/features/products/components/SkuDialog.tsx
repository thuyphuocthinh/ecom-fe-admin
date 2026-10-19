import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Icon } from "@/components/common/Icon";
import { Button, Input, ConfirmDialog } from "@/components/ui";
import { formatCurrency } from "@/utils/format";
import {
  skuFormSchema,
  skuPriceSchema,
  type SkuFormValues,
  type SkuPriceFormValues,
} from "../schemas/product.schema";
import { describeAttributes } from "../utils/attributes";
import { SkuAttributesEditor } from "./SkuAttributesEditor";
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
  onDeleteSku: (productId: string, skuId: string) => Promise<void> | void;
  isPending?: boolean;
}

const EMPTY_NEW_SKU: SkuFormValues = {
  skuCode: "",
  price: undefined as unknown as number,
  compareAtPrice: undefined,
  barcode: "",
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
      // Emptied means "no discount": the backend removes the crossed-out price on null
      compareAtPrice: hasCompare ? (values.compareAtPrice as number) : null,
    });
  };

  return (
    <form
      onSubmit={handleSubmit(save)}
      noValidate
      className="inline-flex items-start gap-1.5 justify-end"
    >
      <Input
        type="number"
        min="1"
        autoFocus
        aria-label={`Giá bán của ${sku.skuCode}`}
        placeholder="Giá bán"
        error={errors.price?.message}
        className="w-24 !h-7 px-2 text-right text-xs"
        containerClassName="w-auto inline-block"
        {...register("price", { valueAsNumber: true })}
      />
      <Input
        type="number"
        min="1"
        aria-label={`Giá gốc của ${sku.skuCode}`}
        placeholder="Giá gốc"
        error={errors.compareAtPrice?.message}
        className="w-24 !h-7 px-2 text-right text-xs"
        containerClassName="w-auto inline-block"
        {...register("compareAtPrice", { valueAsNumber: true })}
      />
      <Button type="submit" size="sm" variant="primary" className="!h-7 !px-2">
        Lưu
      </Button>
      <Button
        type="button"
        size="sm"
        variant="secondary"
        onClick={onCancel}
        className="!h-7 !px-2"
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
  onDeleteSku,
  isPending = false,
}: SkuDialogProps) {
  const [skuToDelete, setSkuToDelete] = useState<{ id: string; code: string } | null>(null);
  // Which SKU's price is being edited in its row (the form itself lives in SkuPriceEditor)
  const [editingSkuId, setEditingSkuId] = useState<string | null>(null);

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
    }
  }, [isOpen, product, reset]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (editingSkuId) {
          setEditingSkuId(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, editingSkuId]);

  if (!isOpen || !product) return null;

  const handleCreateSku = async (data: SkuFormValues) => {
    const hasCompare =
      typeof data.compareAtPrice === "number" && !Number.isNaN(data.compareAtPrice);

    const added = await onAddSku(product.id, {
      skuCode: data.skuCode.trim().toUpperCase(),
      price: data.price,
      compareAtPrice: hasCompare ? data.compareAtPrice : undefined,
      barcode: data.barcode?.trim() || undefined,
      attributes: data.attributes,
    });
    // A refused SKU (say, one with the same attributes as another) keeps what was typed
    if (added) reset(EMPTY_NEW_SKU);
  };

  const handleSavePrice = async (skuId: string, change: SkuPriceChange) => {
    const saved = await onUpdateSkuPrice(product.id, skuId, change);
    if (saved) setEditingSkuId(null);
    return saved;
  };

  const handleConfirmDeleteSku = async () => {
    if (!skuToDelete) return;
    await onDeleteSku(product.id, skuToDelete.id);
    setSkuToDelete(null);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="skuDialogTitle"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[820px] max-h-[calc(100dvh-2rem)] bg-[var(--surface)] text-[var(--fg)] border border-[var(--line)] rounded-[10px] shadow-xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 h-12 shrink-0 flex items-center justify-between border-b border-[var(--line)]">
          <h2 id="skuDialogTitle" className="text-sm font-semibold truncate">
            Biến thể · {product.name}
          </h2>
          <Button
            variant="icon"
            size="sm"
            onClick={onClose}
            aria-label="Đóng"
            className="-mr-1 text-[var(--muted)] hover:text-[var(--fg)]"
          >
            <Icon name="x" size={16} />
          </Button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto flex-1 flex flex-col">
          {/* SKU Table */}
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-xs min-w-[620px]">
              <thead>
                <tr className="border-b border-[var(--line)] bg-[var(--subtle)] text-[var(--muted)]">
                  <th className="py-2.5 px-4 font-medium">SKU</th>
                  <th className="py-2.5 px-4 font-medium">Thuộc tính</th>
                  <th className="py-2.5 px-4 font-medium text-right">Giá bán</th>
                  <th className="py-2.5 px-4 font-medium text-right">Giá gốc</th>
                  <th className="py-2.5 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {product.skus.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[var(--muted)]">
                      Sản phẩm chưa có biến thể nào.
                    </td>
                  </tr>
                ) : (
                  product.skus.map((s) => {
                    const isEditing = editingSkuId === s.id;

                    return (
                      <tr key={s.id} className="hover:bg-[var(--subtle)] transition-colors">
                        <td className="py-2.5 px-4 font-mono font-medium">{s.skuCode}</td>

                        <td className="py-2.5 px-4 text-[var(--muted)]">
                          {describeAttributes(s.attributes) || "—"}
                        </td>

                        {/* Prices (edited inline) */}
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
                            <td className="py-2.5 px-4 text-right tabular-nums font-semibold">
                              {formatCurrency(s.price)}
                            </td>
                            <td className="py-2.5 px-4 text-right tabular-nums text-[var(--muted)]">
                              {s.compareAtPrice ? formatCurrency(s.compareAtPrice) : "—"}
                            </td>
                          </>
                        )}

                        <td className="py-2.5 px-4 text-right whitespace-nowrap">
                          {!isEditing && (
                            <div className="inline-flex items-center gap-1 justify-end">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setEditingSkuId(s.id)}
                              >
                                Sửa giá
                              </Button>
                              <Button
                                size="sm"
                                variant="icon"
                                onClick={() => setSkuToDelete({ id: s.id, code: s.skuCode })}
                                aria-label={`Xóa biến thể ${s.skuCode}`}
                                className="text-[var(--bad)] hover:bg-[var(--bad-bg)] hover:text-[var(--bad)]"
                              >
                                <Icon name="trash" size={14} />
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

          {/* Quick Add Sku Form */}
          <form
            onSubmit={handleSubmit(handleCreateSku)}
            noValidate
            className="p-4 border-t border-[var(--line)] bg-[var(--surface)] shrink-0 space-y-3"
          >
            <h3 className="text-[13px] font-semibold text-[var(--fg)]">Thêm biến thể</h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-start">
              <Input
                id="nSkuCode"
                label="Mã SKU"
                required
                placeholder="AO-OXF-XL"
                className="font-mono"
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
                className="tabular-nums"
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

            <div className="flex justify-end">
              <Button type="submit" variant="primary" disabled={isPending} className="h-8">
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
  );
}
