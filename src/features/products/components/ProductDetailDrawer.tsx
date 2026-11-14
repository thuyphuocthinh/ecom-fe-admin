import { useState } from "react";
import { Icon } from "@/components/common/Icon";
import { Badge, Button, Drawer, Image } from "@/components/ui";
import { formatCurrency, formatDate } from "@/utils/format";
import { useProductDetailQuery } from "../hooks/useProductsQuery";
import { SkuDetailModal } from "./SkuDetailModal";
import type { Product, ProductStatus, Sku } from "../types/product.types";

export interface ProductDetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  productId: string | null;
  onEditProduct?: (product: Product) => void;
  onOpenSkuDialog?: (product: Product) => void;
}

function getStatusBadge(status: ProductStatus) {
  if (status === "PUBLISHED") {
    return <Badge tone="ok">Đang bán</Badge>;
  }
  if (status === "ARCHIVED") {
    return <Badge tone="bad">Lưu trữ</Badge>;
  }
  return <Badge tone="neutral">Bản nháp</Badge>;
}

function getPriceDisplay(skus: Sku[]): string {
  if (!skus.length) return "Chưa định giá";
  const prices = skus.map((s) => s.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  if (min === max) return formatCurrency(min);
  return `${formatCurrency(min)} – ${formatCurrency(max)}`;
}

/**
 * Enterprise Product Detail Drawer:
 * - Trượt từ cạnh phải màn hình với kích thước xl rộng rãi
 * - Xem ảnh đại diện kích thước lớn, thông tin danh mục, mô tả chi tiết
 * - Danh sách toàn bộ biến thể SKU: bộ thuộc tính (Màu, Size...), dải giá
 * - Tích hợp xem nhanh modal chi tiết từng biến thể SKU qua SkuDetailModal
 * - 100% dùng UI Primitives (Drawer, Button, Image, Badge), không dùng HTML button thuần
 */
export function ProductDetailDrawer({
  isOpen,
  onClose,
  productId,
  onEditProduct,
  onOpenSkuDialog,
}: ProductDetailDrawerProps) {
  const { data: product, isLoading } = useProductDetailQuery(productId);
  const [selectedSkuForModal, setSelectedSkuForModal] = useState<Sku | null>(null);

  if (!isOpen || !productId) return null;

  const footerContent = product && (
    <>
      <div className="flex items-center gap-2">
        {onEditProduct && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => onEditProduct(product)}
            className="cursor-pointer"
          >
            <Icon name="pencil" size={13} />
            <span>Sửa sản phẩm</span>
          </Button>
        )}
        {onOpenSkuDialog && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => onOpenSkuDialog(product)}
            className="cursor-pointer"
          >
            <Icon name="tag" size={13} />
            <span>Quản lý biến thể ({product.skus.length})</span>
          </Button>
        )}
      </div>

      <Button type="button" variant="secondary" onClick={onClose}>
        Đóng
      </Button>
    </>
  );

  return (
    <>
      <Drawer
        isOpen={isOpen}
        onClose={onClose}
        size="xl"
        title="Chi tiết sản phẩm"
        badge={product && getStatusBadge(product.status)}
        footer={footerContent}
      >
        {isLoading || !product ? (
          <div className="flex flex-col items-center justify-center py-20 text-[var(--muted)] gap-2">
            <span className="w-5 h-5 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
            <span>Đang tải thông tin sản phẩm...</span>
          </div>
        ) : (
          <>
            {/* Product Hero Card */}
            <div className="flex flex-col sm:flex-row items-start gap-4 p-4 rounded-xl border border-[var(--line)] bg-[var(--subtle)]/40">
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-lg border border-[var(--line)] bg-[var(--surface)] shrink-0 overflow-hidden shadow-xs">
                <Image
                  src={product.thumbnail}
                  alt={product.name}
                  className="w-full h-full object-cover"
                  fallbackIcon="products"
                />
              </div>

              <div className="min-w-0 flex-1 space-y-2">
                <div>
                  <h3 className="font-semibold text-base text-[var(--fg)] leading-snug">
                    {product.name}
                  </h3>
                  <div className="flex items-center gap-2 mt-1 text-xs text-[var(--muted)]">
                    <span className="font-medium text-[var(--fg)]">
                      {product.categoryName || "Chưa phân loại"}
                    </span>
                    <span>•</span>
                    <span>Tạo ngày {formatDate(product.createdAt)}</span>
                  </div>
                </div>

                <div className="pt-1.5 border-t border-[var(--line)] flex items-baseline gap-2">
                  <span className="text-xs text-[var(--muted)]">Khoảng giá:</span>
                  <span className="text-base font-bold text-[var(--accent-text)] tabular-nums">
                    {getPriceDisplay(product.skus)}
                  </span>
                </div>
              </div>
            </div>

            {/* Product Gallery Section */}
            {Boolean(product.images && product.images.length > 0) && (
              <div className="space-y-1.5">
                <h4 className="font-semibold text-[13px] text-[var(--fg)]">
                  Thư viện ảnh sản phẩm ({product.images!.length})
                </h4>
                <div className="flex flex-wrap gap-2 p-3 rounded-lg border border-[var(--line)] bg-[var(--surface)]">
                  {product.images!.map((imgUrl, idx) => (
                    <div
                      key={`${imgUrl}-${idx}`}
                      className="w-16 h-16 rounded-md border border-[var(--line)] bg-[var(--subtle)] overflow-hidden shrink-0"
                    >
                      <Image
                        src={imgUrl}
                        alt={`${product.name} gallery ${idx + 1}`}
                        className="w-full h-full object-cover hover:scale-105 transition-transform"
                        fallbackIcon="products"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Description Section */}
            <div className="space-y-1.5">
              <h4 className="font-semibold text-[13px] text-[var(--fg)]">Mô tả sản phẩm</h4>
              <div className="p-3.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] text-xs text-[var(--fg)] leading-relaxed whitespace-pre-line">
                {product.description?.trim() ? (
                  product.description
                ) : (
                  <span className="italic text-[var(--muted)]">Chưa có mô tả cho sản phẩm này.</span>
                )}
              </div>
            </div>

            {/* SKUs Variant Table */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-[13px] text-[var(--fg)]">
                  Danh sách biến thể SKU ({product.skus.length})
                </h4>
                {onOpenSkuDialog && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => onOpenSkuDialog(product)}
                    className="!h-auto !p-0 text-xs text-[var(--accent-text)] hover:underline"
                  >
                    + Thêm/Sửa biến thể
                  </Button>
                )}
              </div>

              {!product.skus.length ? (
                <div className="p-4 text-center text-[var(--muted)] rounded-lg border border-dashed border-[var(--line)]">
                  Chưa có biến thể SKU nào.
                </div>
              ) : (
                <div className="rounded-lg border border-[var(--line)] overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[var(--subtle)] text-[var(--muted)] border-b border-[var(--line)]">
                      <tr>
                        <th className="py-2.5 px-3 font-medium w-12">Ảnh</th>
                        <th className="py-2.5 px-3 font-medium">Mã SKU</th>
                        <th className="py-2.5 px-3 font-medium">Thuộc tính</th>
                        <th className="py-2.5 px-3 font-medium text-right">Giá bán</th>
                        <th className="py-2.5 px-3 font-medium text-right">Giá gốc</th>
                        <th className="py-2.5 px-3 text-right font-medium w-20">Chi tiết</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--line)]">
                      {product.skus.map((sku) => {
                        const attrEntries = Object.entries(sku.attributes || {});
                        return (
                          <tr key={sku.id} className="hover:bg-[var(--subtle)]/50 transition-colors">
                            <td className="py-2 px-3">
                              <Image
                                src={sku.imageUrl}
                                alt={sku.skuCode}
                                width={32}
                                height={32}
                                className="w-8 h-8 rounded object-cover border border-[var(--line)]"
                                fallbackIcon="products"
                              />
                            </td>
                            <td className="py-2.5 px-3 font-mono font-medium text-[var(--fg)]">
                              {sku.skuCode}
                            </td>
                            <td className="py-2.5 px-3">
                              {attrEntries.length > 0 ? (
                                <div className="flex flex-wrap gap-1">
                                  {attrEntries.map(([k, v]) => (
                                    <span
                                      key={k}
                                      className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] bg-[var(--subtle)] text-[var(--muted)] border border-[var(--line)]"
                                    >
                                      {k}: <strong className="ml-1 font-semibold text-[var(--fg)]">{v}</strong>
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-[var(--muted)] italic">Mặc định</span>
                              )}
                            </td>
                            <td className="py-2.5 px-3 text-right font-semibold tabular-nums text-[var(--fg)]">
                              {formatCurrency(sku.price)}
                            </td>
                            <td className="py-2.5 px-3 text-right tabular-nums text-[var(--muted)]">
                              {sku.compareAtPrice ? (
                                <span className="line-through">{formatCurrency(sku.compareAtPrice)}</span>
                              ) : (
                                "—"
                              )}
                            </td>
                            <td className="py-2.5 px-3 text-right">
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => setSelectedSkuForModal(sku)}
                                className="!h-6 !px-2 text-[var(--accent-text)] hover:text-[var(--accent)] font-medium"
                              >
                                Xem
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </Drawer>

      {/* Sku Detail Modal (Tái sử dụng UI Primitive Modal) */}
      {selectedSkuForModal && (
        <SkuDetailModal
          isOpen={Boolean(selectedSkuForModal)}
          onClose={() => setSelectedSkuForModal(null)}
          sku={selectedSkuForModal}
          productName={product?.name}
        />
      )}
    </>
  );
}
