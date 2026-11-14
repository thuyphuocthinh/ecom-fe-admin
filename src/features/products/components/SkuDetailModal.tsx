import { Button, Modal, Image } from "@/components/ui";
import { formatCurrency } from "@/utils/format";
import type { Sku } from "../types/product.types";

export interface SkuDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  sku: Sku | null;
  productName?: string;
}

/**
 * Enterprise SKU Detail Modal:
 * - TÁI SỬ DỤNG 100% UI Primitive Component `Modal` từ `@/components/ui`
 * - Không viết lặp lại bất kỳ thẻ overlay hay logic Escape / scroll-lock nào
 * - Hiển thị mã SKU, barcode định danh
 * - Danh sách thuộc tính phân loại
 * - Giá bán, giá niêm yết và tỷ lệ chiết khấu
 * - 100% tuân thủ ADR-0003: Chỉ dùng UI Primitives, 0 thẻ HTML button thuần
 */
export function SkuDetailModal({
  isOpen,
  onClose,
  sku,
  productName,
}: SkuDetailModalProps) {
  if (!isOpen || !sku) return null;

  const attrEntries = Object.entries(sku.attributes || {});
  const discountPercent =
    sku.compareAtPrice && sku.compareAtPrice > sku.price
      ? Math.round(((sku.compareAtPrice - sku.price) / sku.compareAtPrice) * 100)
      : null;

  const footerContent = (
    <Button type="button" variant="secondary" onClick={onClose}>
      Đóng
    </Button>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      title="Chi tiết biến thể SKU"
      subtitle={productName}
      footer={footerContent}
    >
      {/* SKU Image Header */}
      <div className="flex items-center gap-3.5 p-3 rounded-lg border border-[var(--line)] bg-[var(--subtle)]/30">
        <div className="w-16 h-16 rounded-md border border-[var(--line)] bg-[var(--surface)] shrink-0 overflow-hidden shadow-2xs">
          <Image
            src={sku.imageUrl}
            alt={sku.skuCode}
            className="w-full h-full object-cover"
            fallbackIcon="products"
          />
        </div>
        <div className="min-w-0 flex-1">
          <span className="text-[11px] font-semibold text-[var(--muted)] uppercase tracking-wider">
            Biến thể SKU
          </span>
          <h4 className="font-mono font-bold text-sm text-[var(--fg)] truncate">
            {sku.skuCode}
          </h4>
          <span className="text-xs text-[var(--muted)]">
            {sku.barcode ? `Barcode: ${sku.barcode}` : "Chưa thiết lập mã vạch"}
          </span>
        </div>
      </div>

      {/* SKU Code & Barcode */}
      <dl className="grid grid-cols-2 gap-3 p-3 rounded-lg border border-[var(--line)] bg-[var(--subtle)]/30">
        <div>
          <dt className="text-[var(--muted)] font-medium">Mã SKU</dt>
          <dd className="mt-1 font-mono font-bold text-sm text-[var(--fg)]">
            {sku.skuCode}
          </dd>
        </div>
        <div>
          <dt className="text-[var(--muted)] font-medium">Mã vạch (Barcode)</dt>
          <dd className="mt-1 font-mono text-[var(--fg)]">
            {sku.barcode || "Chưa thiết lập"}
          </dd>
        </div>
      </dl>

      {/* Pricing Details */}
      <div className="p-3.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] space-y-2">
        <span className="font-semibold text-[var(--muted)]">Thông tin giá</span>
        <div className="flex items-baseline justify-between pt-1">
          <span className="text-[var(--muted)]">Giá bán:</span>
          <span className="text-base font-bold text-[var(--accent-text)] tabular-nums">
            {formatCurrency(sku.price)}
          </span>
        </div>
        {Boolean(sku.compareAtPrice) && (
          <div className="flex items-center justify-between text-[var(--muted)]">
            <span>Giá gốc (so sánh):</span>
            <span className="line-through tabular-nums font-medium">
              {formatCurrency(sku.compareAtPrice!)}
            </span>
          </div>
        )}
        {discountPercent !== null && (
          <div className="flex items-center justify-between text-[var(--ok)] font-medium pt-1 border-t border-[var(--line)]">
            <span>Mức giảm giá:</span>
            <span className="tabular-nums">Tiết kiệm {discountPercent}%</span>
          </div>
        )}
      </div>

      {/* Attributes List */}
      <div className="space-y-1.5">
        <span className="font-semibold text-[var(--fg)]">Thuộc tính phân loại</span>
        {attrEntries.length === 0 ? (
          <p className="text-[var(--muted)] italic p-2.5 rounded-md border border-[var(--line)] bg-[var(--subtle)]/20">
            Sản phẩm không phân chia thuộc tính (Biến thể mặc định).
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {attrEntries.map(([k, v]) => (
              <div
                key={k}
                className="p-2.5 rounded-md border border-[var(--line)] bg-[var(--subtle)]/30 flex justify-between items-center"
              >
                <span className="text-[var(--muted)]">{k}</span>
                <strong className="font-semibold text-[var(--fg)]">{v}</strong>
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}
