import { useEffect, useState } from "react";
import { Icon } from "@/components/common/Icon";
import { Button } from "@/components/ui/Button";
import { formatCurrency } from "@/utils/format";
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
  // New SKU Form state
  const [skuCode, setSkuCode] = useState("");
  const [price, setPrice] = useState("");
  const [barcode, setBarcode] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Inline price edit state: skuId -> new price string
  const [editingSkuId, setEditingSkuId] = useState<string | null>(null);
  const [editingPrice, setEditingPrice] = useState<string>("");

  useEffect(() => {
    if (isOpen) {
      setSkuCode("");
      setPrice("");
      setBarcode("");
      setErrorMsg(null);
      setEditingSkuId(null);
    }
  }, [isOpen, product]);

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

  const handleCreateSku = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const code = skuCode.trim().toUpperCase();
    const p = parseInt(price, 10);

    if (!code) {
      setErrorMsg("Vui lòng nhập mã SKU.");
      return;
    }
    if (Number.isNaN(p) || p <= 0) {
      setErrorMsg("Vui lòng nhập giá bán hợp lệ (> 0).");
      return;
    }

    try {
      await onAddSku(product.id, {
        skuCode: code,
        price: p,
        barcode: barcode.trim() || undefined,
      });
      setSkuCode("");
      setPrice("");
      setBarcode("");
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
    const p = parseInt(editingPrice, 10);
    if (Number.isNaN(p) || p <= 0) {
      setErrorMsg("Giá bán phải lớn hơn 0.");
      return;
    }
    await onUpdateSkuPrice(product.id, skuId, p);
    setEditingSkuId(null);
  };

  const handleDelete = async (skuId: string, code: string) => {
    if (window.confirm(`Xóa biến thể "${code}"? Biến thể sẽ bị gỡ khỏi sản phẩm.`)) {
      await onDeleteSku(product.id, skuId);
    }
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
                              <input
                                type="number"
                                min="1"
                                autoFocus
                                value={editingPrice}
                                onChange={(e) => setEditingPrice(e.target.value)}
                                className="w-24 h-7 px-2 text-right text-xs rounded border border-[var(--accent)] bg-[var(--surface)] text-[var(--fg)] focus:outline-none"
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
            onSubmit={handleCreateSku}
            className="p-4 border-t border-[var(--line)] bg-[var(--surface)] shrink-0"
          >
            <h3 className="text-[13px] font-semibold mb-3 text-[var(--fg)]">
              Thêm biến thể
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
              <div>
                <label
                  htmlFor="nSkuCode"
                  className="block text-[13px] font-medium text-[var(--fg)] mb-1.5"
                >
                  Mã SKU <span className="text-[var(--bad)]">*</span>
                </label>
                <input
                  id="nSkuCode"
                  required
                  value={skuCode}
                  onChange={(e) => setSkuCode(e.target.value.toUpperCase())}
                  placeholder="AO-OXF-XL"
                  className="w-full h-8 px-2.5 rounded-md border border-[var(--line-strong)] bg-[var(--surface)] text-[13px] font-mono text-[var(--fg)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]"
                />
              </div>

              <div>
                <label
                  htmlFor="nSkuPrice"
                  className="block text-[13px] font-medium text-[var(--fg)] mb-1.5"
                >
                  Giá bán (₫) <span className="text-[var(--bad)]">*</span>
                </label>
                <input
                  id="nSkuPrice"
                  type="number"
                  min="1"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="350000"
                  className="w-full h-8 px-2.5 rounded-md border border-[var(--line-strong)] bg-[var(--surface)] text-[13px] tabular-nums text-[var(--fg)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]"
                />
              </div>

              <div>
                <label
                  htmlFor="nSkuBarcode"
                  className="block text-[13px] font-medium text-[var(--fg)] mb-1.5"
                >
                  Mã vạch
                </label>
                <input
                  id="nSkuBarcode"
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  placeholder="893000…"
                  className="w-full h-8 px-2.5 rounded-md border border-[var(--line-strong)] bg-[var(--surface)] text-[13px] font-mono text-[var(--fg)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]"
                />
              </div>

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
    </div>
  );
}
