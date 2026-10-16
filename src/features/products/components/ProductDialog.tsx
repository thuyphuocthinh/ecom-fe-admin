import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/common/Icon";
import { Button } from "@/components/ui/Button";
import type { CategoryOption, Product, ProductFormData } from "../types/product.types";

export interface ProductDialogProps {
  isOpen: boolean;
  onClose: () => void;
  product?: Product | null;
  categories: CategoryOption[];
  onSubmit: (data: ProductFormData) => Promise<void> | void;
  isSubmitting?: boolean;
}

export function ProductDialog({
  isOpen,
  onClose,
  product,
  categories,
  onSubmit,
  isSubmitting = false,
}: ProductDialogProps) {
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [description, setDescription] = useState("");

  // First SKU (for create mode)
  const [skuCode, setSkuCode] = useState("");
  const [price, setPrice] = useState("");
  const [compareAtPrice, setCompareAtPrice] = useState("");
  const [totalStock, setTotalStock] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setFormError(null);
      if (product) {
        setName(product.name);
        setCategoryId(product.categoryId);
        setThumbnail(product.thumbnail || "");
        setDescription(product.description || "");
        setSkuCode("");
        setPrice("");
        setCompareAtPrice("");
        setTotalStock("");
      } else {
        setName("");
        setCategoryId(categories[0]?.id || "");
        setThumbnail("");
        setDescription("");
        setSkuCode("");
        setPrice("");
        setCompareAtPrice("");
        setTotalStock("");
      }
      setTimeout(() => nameInputRef.current?.focus(), 50);
    }
  }, [isOpen, product, categories]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedName = name.trim();
    if (!trimmedName) {
      setFormError("Vui lòng nhập tên sản phẩm.");
      return;
    }
    if (!categoryId) {
      setFormError("Vui lòng chọn danh mục.");
      return;
    }

    const payload: ProductFormData = {
      name: trimmedName,
      categoryId,
      thumbnail: thumbnail.trim() || undefined,
      description: description.trim() || undefined,
    };

    if (!product) {
      const code = skuCode.trim();
      const p = price ? parseInt(price, 10) : undefined;
      const cmp = compareAtPrice ? parseInt(compareAtPrice, 10) : undefined;
      const stock = totalStock ? parseInt(totalStock, 10) : 0;

      if (code || p !== undefined) {
        if (!code || p === undefined || Number.isNaN(p) || p <= 0) {
          setFormError("Nhập đủ mã SKU và giá bán hợp lệ (> 0), hoặc để trống cả hai.");
          return;
        }
        payload.skuCode = code;
        payload.price = p;
        payload.compareAtPrice = cmp;
        payload.totalStock = stock;
      }
    }

    await onSubmit(payload);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="productDialogTitle"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[560px] max-h-[calc(100dvh-2rem)] bg-[var(--surface)] text-[var(--fg)] border border-[var(--line)] rounded-[10px] shadow-xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 h-12 shrink-0 flex items-center justify-between border-b border-[var(--line)]">
          <h2 id="productDialogTitle" className="text-sm font-semibold">
            {product ? "Sửa sản phẩm" : "Thêm sản phẩm"}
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-col min-h-0 flex-1">
          <div className="p-4 space-y-4 overflow-y-auto flex-1">
            {formError && (
              <div className="p-2.5 rounded-md bg-[var(--bad-bg)] text-[var(--bad)] text-xs font-medium">
                {formError}
              </div>
            )}

            {/* Product Name */}
            <div>
              <label htmlFor="fProductName" className="block text-[13px] font-medium text-[var(--fg)] mb-1.5">
                Tên sản phẩm <span className="text-[var(--bad)]">*</span>
              </label>
              <input
                id="fProductName"
                ref={nameInputRef}
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ví dụ: Áo sơ mi Oxford"
                className="w-full h-8 px-2.5 rounded-md border border-[var(--line-strong)] bg-[var(--surface)] text-[13px] text-[var(--fg)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]"
              />
            </div>

            {/* Category & Thumbnail Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="fProductCategory" className="block text-[13px] font-medium text-[var(--fg)] mb-1.5">
                  Danh mục <span className="text-[var(--bad)]">*</span>
                </label>
                <select
                  id="fProductCategory"
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md border border-[var(--line-strong)] bg-[var(--surface)] text-[13px] text-[var(--fg)] focus:outline-none focus:border-[var(--accent)] cursor-pointer pr-7"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.parentId ? `— ${c.name}` : c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="fProductThumb" className="block text-[13px] font-medium text-[var(--fg)] mb-1.5">
                  Ảnh đại diện (đường dẫn)
                </label>
                <input
                  id="fProductThumb"
                  type="url"
                  value={thumbnail}
                  onChange={(e) => setThumbnail(e.target.value)}
                  placeholder="https://…"
                  className="w-full h-8 px-2.5 rounded-md border border-[var(--line-strong)] bg-[var(--surface)] text-[13px] text-[var(--fg)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="fProductDesc" className="block text-[13px] font-medium text-[var(--fg)] mb-1.5">
                Mô tả
              </label>
              <textarea
                id="fProductDesc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Chất liệu, kiểu dáng, hướng dẫn bảo quản…"
                className="w-full h-auto py-2 px-2.5 rounded-md border border-[var(--line-strong)] bg-[var(--surface)] text-[13px] text-[var(--fg)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]"
              />
            </div>

            {/* First SKU Fieldset (Only when creating a new product) */}
            {!product && (
              <fieldset className="border-t border-[var(--line)] pt-4">
                <legend className="text-[13px] font-semibold pr-2 text-[var(--fg)]">
                  Biến thể đầu tiên
                </legend>
                <p className="text-xs text-[var(--muted)] !mt-0 mb-3">
                  Cần ít nhất một biến thể có giá thì mới đăng bán được.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="col-span-2 sm:col-span-1">
                    <label htmlFor="fSkuCode" className="block text-[13px] font-medium text-[var(--fg)] mb-1.5">
                      Mã SKU
                    </label>
                    <input
                      id="fSkuCode"
                      value={skuCode}
                      onChange={(e) => setSkuCode(e.target.value.toUpperCase())}
                      placeholder="AO-OXF-M"
                      className="w-full h-8 px-2.5 rounded-md border border-[var(--line-strong)] bg-[var(--surface)] text-[13px] font-mono text-[var(--fg)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]"
                    />
                  </div>

                  <div>
                    <label htmlFor="fSkuPrice" className="block text-[13px] font-medium text-[var(--fg)] mb-1.5">
                      Giá bán (₫)
                    </label>
                    <input
                      id="fSkuPrice"
                      type="number"
                      min="1"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="350000"
                      className="w-full h-8 px-2.5 rounded-md border border-[var(--line-strong)] bg-[var(--surface)] text-[13px] tabular-nums text-[var(--fg)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]"
                    />
                  </div>

                  <div>
                    <label htmlFor="fSkuCompare" className="block text-[13px] font-medium text-[var(--fg)] mb-1.5">
                      Giá gốc (₫)
                    </label>
                    <input
                      id="fSkuCompare"
                      type="number"
                      min="1"
                      value={compareAtPrice}
                      onChange={(e) => setCompareAtPrice(e.target.value)}
                      placeholder="450000"
                      className="w-full h-8 px-2.5 rounded-md border border-[var(--line-strong)] bg-[var(--surface)] text-[13px] tabular-nums text-[var(--fg)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]"
                    />
                  </div>

                  <div>
                    <label htmlFor="fSkuStock" className="block text-[13px] font-medium text-[var(--fg)] mb-1.5">
                      Tồn kho
                    </label>
                    <input
                      id="fSkuStock"
                      type="number"
                      min="0"
                      value={totalStock}
                      onChange={(e) => setTotalStock(e.target.value)}
                      placeholder="0"
                      className="w-full h-8 px-2.5 rounded-md border border-[var(--line-strong)] bg-[var(--surface)] text-[13px] tabular-nums text-[var(--fg)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]"
                    />
                  </div>
                </div>
              </fieldset>
            )}
          </div>

          {/* Footer Actions */}
          <div className="px-4 py-2.5 shrink-0 border-t border-[var(--line)] flex justify-end gap-2 bg-[var(--surface)]">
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
              {isSubmitting ? "Đang lưu…" : "Lưu sản phẩm"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
