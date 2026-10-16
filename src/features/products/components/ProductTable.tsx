import { useState } from "react";
import { Icon } from "@/components/common/Icon";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatCurrency, formatDate, formatNumber } from "@/utils/format";
import type { Product, ProductStatus } from "../types/product.types";

export interface ProductTableProps {
  products: Product[];
  isLoading?: boolean;
  onEditProduct: (product: Product) => void;
  onOpenSkuDialog: (product: Product) => void;
  onBulkStatusChange: (ids: string[], status: ProductStatus) => void;
}

function getStatusBadge(status: ProductStatus) {
  let tone: BadgeTone = "neutral";
  let label = "Bản nháp";

  if (status === "PUBLISHED") {
    tone = "ok";
    label = "Đang bán";
  } else if (status === "ARCHIVED") {
    tone = "bad";
    label = "Lưu trữ";
  }

  return <Badge tone={tone}>{label}</Badge>;
}

function getPriceDisplay(product: Product): string {
  if (!product.skus.length) return "Chưa có giá";
  const prices = product.skus.map((s) => s.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  if (min === max) return formatCurrency(min);
  return `${formatCurrency(min)} – ${formatCurrency(max)}`;
}

function getAvailableStock(product: Product): number {
  return product.skus.reduce((sum, s) => sum + Math.max(0, s.totalStock - s.reserved), 0);
}

export function ProductTable({
  products,
  isLoading,
  onEditProduct,
  onOpenSkuDialog,
  onBulkStatusChange,
}: ProductTableProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  const allSelected = products.length > 0 && selectedIds.length === products.length;
  const isIndeterminate = selectedIds.length > 0 && selectedIds.length < products.length;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(products.map((p) => p.id));
    }
  };

  const toggleSelectRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleBulkAction = (status: ProductStatus) => {
    onBulkStatusChange(selectedIds, status);
    setSelectedIds([]);
  };

  return (
    <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--fg)] shadow-xs overflow-hidden">
      {/* Bulk Action Bar (when rows are selected) */}
      {selectedIds.length > 0 && (
        <div className="flex items-center justify-between gap-3 px-4 py-2 bg-[var(--accent-soft)] border-b border-[var(--line)] text-xs">
          <span className="font-semibold text-[var(--accent-text)]">
            Đã chọn {selectedIds.length} sản phẩm
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleBulkAction("PUBLISHED")}
            >
              Đăng bán
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleBulkAction("DRAFT")}
            >
              Gỡ bán
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleBulkAction("ARCHIVED")}
            >
              Lưu trữ
            </Button>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="text-[var(--muted)] hover:text-[var(--fg)] underline ml-2 cursor-pointer"
            >
              Bỏ chọn
            </button>
          </div>
        </div>
      )}

      {/* Table Container */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs min-w-[850px]">
          <thead>
            <tr className="border-b border-[var(--line)] bg-[var(--subtle)] text-[var(--muted)]">
              <th className="py-2.5 px-3 w-10">
                <input
                  type="checkbox"
                  aria-label="Chọn tất cả sản phẩm"
                  checked={allSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = isIndeterminate;
                  }}
                  onChange={toggleSelectAll}
                  className="w-4 h-4 rounded border-[var(--line-strong)] text-[var(--accent)] cursor-pointer"
                />
              </th>
              <th className="py-2.5 px-3 font-medium">Sản phẩm</th>
              <th className="py-2.5 px-3 font-medium">Trạng thái</th>
              <th className="py-2.5 px-3 font-medium text-right">Tồn kho khả dụng</th>
              <th className="py-2.5 px-3 font-medium">Danh mục</th>
              <th className="py-2.5 px-3 font-medium">Biến thể</th>
              <th className="py-2.5 px-3 font-medium text-right">Giá bán</th>
              <th className="py-2.5 px-3 font-medium">Ngày tạo</th>
              <th className="py-2.5 px-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line)]">
            {isLoading ? (
              <tr>
                <td colSpan={9} className="py-12 text-center text-[var(--muted)]">
                  Đang tải dữ liệu sản phẩm…
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-12 text-center text-[var(--muted)]">
                  Không tìm thấy sản phẩm nào phù hợp với bộ lọc.
                </td>
              </tr>
            ) : (
              products.map((p) => {
                const isSelected = selectedIds.includes(p.id);
                const stock = getAvailableStock(p);
                const isMenuOpen = activeMenuId === p.id;

                return (
                  <tr
                    key={p.id}
                    aria-selected={isSelected}
                    className={`transition-colors hover:bg-[var(--subtle)] ${
                      isSelected ? "bg-[var(--accent-soft)]/50" : ""
                    }`}
                  >
                    {/* Checkbox */}
                    <td className="py-2.5 px-3">
                      <input
                        type="checkbox"
                        aria-label={`Chọn sản phẩm ${p.name}`}
                        checked={isSelected}
                        onChange={() => toggleSelectRow(p.id)}
                        className="w-4 h-4 rounded border-[var(--line-strong)] text-[var(--accent)] cursor-pointer"
                      />
                    </td>

                    {/* Product Name & Thumbnail */}
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {p.thumbnail ? (
                          <img
                            src={p.thumbnail}
                            alt=""
                            className="w-9 h-9 rounded-md object-cover border border-[var(--line)] shrink-0 bg-[var(--subtle)]"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-md bg-[var(--accent-soft)] text-[var(--accent-text)] grid place-items-center font-bold text-xs shrink-0">
                            {p.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => onEditProduct(p)}
                            className="font-medium text-[var(--fg)] hover:text-[var(--accent-text)] hover:underline truncate block text-left max-w-[260px] cursor-pointer"
                          >
                            {p.name}
                          </button>
                          <div className="text-[11px] font-mono text-[var(--muted)] truncate">
                            {p.skus[0]?.skuCode || "Chưa có SKU"}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Status Badge */}
                    <td className="py-2.5 px-3">{getStatusBadge(p.status)}</td>

                    {/* Available Stock */}
                    <td className="py-2.5 px-3 text-right tabular-nums">
                      <span className={stock === 0 ? "text-[var(--bad)] font-semibold" : "text-[var(--fg)]"}>
                        {formatNumber(stock)}
                      </span>
                    </td>

                    {/* Category */}
                    <td className="py-2.5 px-3 text-[var(--muted)] truncate max-w-[140px]">
                      {p.categoryName || "Chưa phân loại"}
                    </td>

                    {/* Variants */}
                    <td className="py-2.5 px-3">
                      <button
                        type="button"
                        onClick={() => onOpenSkuDialog(p)}
                        className="font-medium text-[var(--accent-text)] hover:underline cursor-pointer"
                      >
                        {p.skus.length} biến thể
                      </button>
                    </td>

                    {/* Price Range */}
                    <td className="py-2.5 px-3 text-right font-semibold tabular-nums text-[var(--fg)] whitespace-nowrap">
                      {getPriceDisplay(p)}
                    </td>

                    {/* Created Date */}
                    <td className="py-2.5 px-3 text-[var(--muted)] tabular-nums whitespace-nowrap">
                      {formatDate(p.createdAt)}
                    </td>

                    {/* Actions Menu */}
                    <td className="py-2.5 px-3 text-right relative">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onEditProduct(p)}
                          title="Sửa thông tin sản phẩm"
                        >
                          <Icon name="pencil" size={13} />
                          <span>Sửa</span>
                        </Button>

                        <div className="relative">
                          <Button
                            variant="icon"
                            size="sm"
                            aria-label={`Thao tác khác cho ${p.name}`}
                            onClick={() => setActiveMenuId(isMenuOpen ? null : p.id)}
                          >
                            <Icon name="chevron-down" size={14} />
                          </Button>

                          {/* Quick Dropdown Menu */}
                          {isMenuOpen && (
                            <>
                              <div
                                className="fixed inset-0 z-30"
                                onClick={() => setActiveMenuId(null)}
                              />
                              <div className="absolute right-0 top-full mt-1 w-44 rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] shadow-xl p-1 z-40 text-left space-y-0.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setActiveMenuId(null);
                                    onOpenSkuDialog(p);
                                  }}
                                  className="w-full text-left px-2.5 py-1.5 rounded-md text-xs hover:bg-[var(--subtle)] flex items-center gap-2 cursor-pointer"
                                >
                                  <Icon name="products" size={14} className="text-[var(--muted)]" />
                                  <span>Quản lý biến thể</span>
                                </button>
                                <div className="h-px bg-[var(--line)] my-1" />
                                {p.status !== "PUBLISHED" ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setActiveMenuId(null);
                                      onBulkStatusChange([p.id], "PUBLISHED");
                                    }}
                                    className="w-full text-left px-2.5 py-1.5 rounded-md text-xs hover:bg-[var(--subtle)] text-[var(--ok)] flex items-center gap-2 cursor-pointer"
                                  >
                                    <Icon name="check" size={14} />
                                    <span>Đăng bán</span>
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setActiveMenuId(null);
                                      onBulkStatusChange([p.id], "DRAFT");
                                    }}
                                    className="w-full text-left px-2.5 py-1.5 rounded-md text-xs hover:bg-[var(--subtle)] text-[var(--muted)] flex items-center gap-2 cursor-pointer"
                                  >
                                    <Icon name="x" size={14} />
                                    <span>Gỡ bán (Bản nháp)</span>
                                  </button>
                                )}
                                {p.status !== "ARCHIVED" && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setActiveMenuId(null);
                                      onBulkStatusChange([p.id], "ARCHIVED");
                                    }}
                                    className="w-full text-left px-2.5 py-1.5 rounded-md text-xs hover:bg-[var(--bad-bg)] text-[var(--bad)] flex items-center gap-2 cursor-pointer"
                                  >
                                    <Icon name="trash" size={14} />
                                    <span>Lưu trữ</span>
                                  </button>
                                )}
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
