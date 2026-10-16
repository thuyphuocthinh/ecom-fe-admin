import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Icon } from "@/components/common/Icon";
import { Button, Input, ConfirmDialog } from "@/components/ui";
import { formatCurrency } from "@/utils/format";
import { skuFormSchema, type SkuFormValues } from "../schemas/product.schema";
import type { Product, SkuFormData } from "../types/product.types";

export interface SkuDialogProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  onAddSku: (productId: string, data: SkuFormData) => Promise<void> | void;
  onUpdateSkuPrice: (productId: string, skuId: string, price: number) => Promise<void> | void;
  onDeleteSku: (productId: string, skuId: string) => Promise<void> | void;
  isPending?: boolean;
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
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [skuToDelete, setSkuToDelete] = useState<{ id: string; code: string } | null>(null);

  // Inline price edit state: skuId -> new price string
  const [editingSkuId, setEditingSkuId] = useState<string | null>(null);
  const [editingPrice, setEditingPrice] = useState<string>("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SkuFormValues>({
    resolver: zodResolver(skuFormSchema),
    mode: "onTouched",
    defaultValues: {
      skuCode: "",
      price: undefined,
      barcode: "",
    },
  });

  useEffect(() => {
    if (isOpen) {
      reset({
        skuCode: "",
        price: undefined,
        barcode: "",
      });
      setErrorMsg(null);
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
    setErrorMsg(null);

    try {
      await onAddSku(product.id, {
        skuCode: data.skuCode.trim().toUpperCase(),
        price: data.price,
        barcode: data.barcode?.trim() || undefined,
      });
      reset({
        skuCode: "",
        price: undefined,
        barcode: "",
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Không thể thêm biến thể.";
      setErrorMsg(msg);
    }
  };

  const handleStartEditPrice = (skuId: string, currentPrice: number) => {
    setEditingSkuId(skuId);
    setEditingPrice(String(currentPrice));
  };

  const handleSavePrice = async (skuId: string) => {
    const priceResult = z
      .number({ message: "Giá bán phải là số hợp lệ." })
      .positive("Giá bán phải lớn hơn 0.")
      .safeParse(Number(editingPrice));

    if (!priceResult.success) {
      setErrorMsg(priceResult.error.issues[0]?.message ?? "Giá bán không hợp lệ.");
      return;
    }

    await onUpdateSkuPrice(product.id, skuId, priceResult.data);
    setEditingSkuId(null);
  };

  const handleDelete = (skuId: string, code: string) => {
    setSkuToDelete({ id: skuId, code });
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
        className="w-full max-w-[760px] max-h-[calc(100dvh-2rem)] bg-[var(--surface)] text-[var(--fg)] border border-[var(--line)] rounded-[10px] shadow-xl flex flex-col overflow-hidden"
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
          {errorMsg && (
            <div className="m-4 mb-0 p-2.5 rounded-md bg-[var(--bad-bg)] text-[var(--bad)] text-xs font-medium">
              {errorMsg}
            </div>
          )}

          {/* SKU Table */}
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left text-xs min-w-[560px]">
              <thead>
                <tr className="border-b border-[var(--line)] bg-[var(--subtle)] text-[var(--muted)]">
                  <th className="py-2.5 px-4 font-medium">SKU</th>
                  <th className="py-2.5 px-4 font-medium text-right">Giá bán</th>
                  <th className="py-2.5 px-4 font-medium text-right">Giá gốc</th>
                  <th className="py-2.5 px-4 font-medium">Mã vạch</th>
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
                        <td className="py-2.5 px-4 font-mono font-medium">
                          {s.skuCode}
                        </td>

                        {/* Price (with inline editing) */}
                        <td className="py-2.5 px-4 text-right tabular-nums">
                          {isEditing ? (
                            <div className="inline-flex items-center gap-1.5 justify-end">
                              <Input
                                type="number"
                                min="1"
                                autoFocus
                                value={editingPrice}
                                onChange={(e) => setEditingPrice(e.target.value)}
                                className="w-24 !h-7 px-2 text-right text-xs"
                                containerClassName="w-auto inline-block"
                              />
                              <Button
                                size="sm"
                                variant="primary"
                                onClick={() => handleSavePrice(s.id)}
                                className="!h-7 !px-2"
                              >
                                Lưu
                              </Button>
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => setEditingSkuId(null)}
                                className="!h-7 !px-2"
                              >
                                Hủy
                              </Button>
                            </div>
                          ) : (
                            <span className="font-semibold">{formatCurrency(s.price)}</span>
                          )}
                        </td>

                        <td className="py-2.5 px-4 text-right tabular-nums text-[var(--muted)]">
                          {s.compareAtPrice ? formatCurrency(s.compareAtPrice) : "—"}
                        </td>

                        <td className="py-2.5 px-4 font-mono text-[var(--muted)]">
                          {s.barcode || "—"}
                        </td>

                        <td className="py-2.5 px-4 text-right whitespace-nowrap">
                          {!isEditing && (
                            <div className="inline-flex items-center gap-1 justify-end">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleStartEditPrice(s.id, s.price)}
                              >
                                Sửa giá
                              </Button>
                              <Button
                                size="sm"
                                variant="icon"
                                onClick={() => handleDelete(s.id, s.skuCode)}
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
            className="p-4 border-t border-[var(--line)] bg-[var(--surface)] shrink-0"
          >
            <h3 className="text-[13px] font-semibold mb-3 text-[var(--fg)]">
              Thêm biến thể
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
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
                id="nSkuBarcode"
                label="Mã vạch"
                placeholder="893000…"
                className="font-mono"
                error={errors.barcode?.message}
                {...register("barcode")}
              />

              <div>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={isPending}
                  className="w-full h-8"
                >
                  Thêm biến thể
                </Button>
              </div>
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
