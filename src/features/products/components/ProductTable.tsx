import { useState } from "react";
import { Icon } from "@/components/common/Icon";
import {
  Badge,
  type BadgeTone,
  Button,
  Checkbox,
  DropdownMenu,
  type DropdownMenuItem,
} from "@/components/ui";
import { formatCurrency, formatDate } from "@/utils/format";
import type { Product, ProductStatus } from "../types/product.types";

export interface ProductTableProps {
  products: Product[];
  isLoading?: boolean;
  onEditProduct: (product: Product) => void;
  onOpenSkuDialog: (product: Product) => void;
  onBulkStatusChange: (ids: string[], status: ProductStatus) => void;
  /** How many products match in all, when the backend can tell (it cannot with a search or a category) */
  total?: number;
  hasMore: boolean;
  isLoadingMore?: boolean;
  onLoadMore: () => void;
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

export function ProductTable({
  products,
  isLoading,
  onEditProduct,
  onOpenSkuDialog,
  onBulkStatusChange,
  total,
  hasMore,
  isLoadingMore = false,
  onLoadMore,
}: ProductTableProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const allSelected =
    products.length > 0 &&
    selectedIds.length === products.length;

  const isIndeterminate =
    selectedIds.length > 0 && selectedIds.length < products.length;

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
    <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--fg)] shadow-xs">
      {/* Bulk Action Bar (when rows are selected) */}
      {selectedIds.length > 0 && (
        <div className="flex items-center justify-between gap-3 px-4 py-2 bg-[var(--accent-soft)] border-b border-[var(--line)] text-xs first:rounded-t-xl">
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
              variant="danger"
              size="sm"
              onClick={() => handleBulkAction("ARCHIVED")}
            >
              Lưu trữ
            </Button>
          </div>
        </div>
      )}

      {/* Table Container */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-[var(--line)] bg-[var(--subtle)] text-[var(--muted)] font-medium">
              <th className="py-2.5 px-3 w-10 text-center">
                <Checkbox
                  checked={allSelected}
                  indeterminate={isIndeterminate}
                  onChange={toggleSelectAll}
                  aria-label="Chọn tất cả sản phẩm"
                />
              </th>
              <th className="py-2.5 px-3 font-semibold text-[var(--fg)]">
                Sản phẩm
              </th>
              <th className="py-2.5 px-3">Danh mục</th>
              <th className="py-2.5 px-3">Biến thể</th>
              <th className="py-2.5 px-3">Trạng thái</th>
              <th className="py-2.5 px-3 text-right">Khoảng giá</th>
              <th className="py-2.5 px-3">Cập nhật</th>
              <th className="py-2.5 px-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line)]">
            {isLoading ? (
              <tr>
                <td
                  colSpan={8}
                  className="py-12 text-center text-xs text-[var(--muted)]"
                >
                  Đang tải danh sách sản phẩm…
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="py-12 text-center text-xs text-[var(--muted)]"
                >
                  Không tìm thấy sản phẩm nào phù hợp.
                </td>
              </tr>
            ) : (
              products.map((p) => {
                const isSelected = selectedIds.includes(p.id);

                const menuItems: DropdownMenuItem[] = [
                  {
                    key: "skus",
                    label: "Quản lý biến thể",
                    icon: (
                      <Icon
                        name="products"
                        size={14}
                        className="text-[var(--muted)]"
                      />
                    ),
                    onClick: () => onOpenSkuDialog(p),
                  },
                  p.status !== "PUBLISHED"
                    ? {
                        key: "publish",
                        label: "Đăng bán",
                        icon: (
                          <Icon
                            name="check"
                            size={14}
                            className="text-[var(--ok)]"
                          />
                        ),
                        dividerBefore: true,
                        onClick: () => onBulkStatusChange([p.id], "PUBLISHED"),
                      }
                    : {
                        key: "draft",
                        label: "Gỡ bán (Bản nháp)",
                        icon: (
                          <Icon
                            name="x"
                            size={14}
                            className="text-[var(--muted)]"
                          />
                        ),
                        dividerBefore: true,
                        onClick: () => onBulkStatusChange([p.id], "DRAFT"),
                      },
                  ...(p.status !== "ARCHIVED"
                    ? [
                        {
                          key: "archive",
                          label: "Lưu trữ",
                          icon: <Icon name="trash" size={14} />,
                          danger: true,
                          onClick: () => onBulkStatusChange([p.id], "ARCHIVED"),
                        },
                      ]
                    : []),
                ];

                return (
                  <tr
                    key={p.id}
                    className={`hover:bg-[var(--subtle)] transition-colors ${
                      isSelected ? "bg-[var(--accent-soft)]/40" : ""
                    }`}
                  >
                    <td className="py-2.5 px-3 text-center">
                      <Checkbox
                        checked={isSelected}
                        onChange={() => toggleSelectRow(p.id)}
                        aria-label={`Chọn sản phẩm ${p.name}`}
                      />
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-md border border-[var(--line)] bg-[var(--subtle)] shrink-0 flex items-center justify-center overflow-hidden">
                          {p.thumbnail ? (
                            <img
                              src={p.thumbnail}
                              alt={p.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Icon
                              name="products"
                              size={16}
                              className="text-[var(--muted)]"
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => onEditProduct(p)}
                            className="font-semibold text-[var(--fg)] truncate hover:text-[var(--accent)] hover:underline text-left cursor-pointer"
                          >
                            {p.name}
                          </button>
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-[var(--muted)] whitespace-nowrap">
                      {p.categoryName || "Chưa phân loại"}
                    </td>
                    <td className="py-2.5 px-3">
                      <button
                        type="button"
                        onClick={() => onOpenSkuDialog(p)}
                        className="font-medium text-[var(--accent-text)] hover:underline cursor-pointer"
                      >
                        {p.skus.length} biến thể
                      </button>
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {getStatusBadge(p.status)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-medium text-[var(--fg)] whitespace-nowrap tabular-nums">
                      {getPriceDisplay(p)}
                    </td>
                    <td className="py-2.5 px-3 text-[var(--muted)] whitespace-nowrap tabular-nums">
                      {formatDate(p.createdAt)}
                    </td>

                    {/* Actions Menu */}
                    <td className="py-2.5 px-3 text-right">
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

                        <DropdownMenu
                          placement="auto"
                          align="right"
                          items={menuItems}
                          trigger={
                            <Button
                              variant="icon"
                              size="sm"
                              aria-label={`Thao tác khác cho ${p.name}`}
                              className="!w-7 !h-7 text-[var(--muted)] hover:text-[var(--fg)] hover:bg-[var(--subtle)] rounded-md cursor-pointer"
                            >
                              <Icon name="ellipsis" size={14} />
                            </Button>
                          }
                        />
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer: the list is read by cursor, so there are no page numbers, only "load more" */}
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-t border-[var(--line)] text-xs text-[var(--muted)]">
        <span>
          Đang hiển thị{" "}
          <strong className="font-semibold text-[var(--fg)] tabular-nums">
            {products.length}
          </strong>
          {total !== undefined && total >= products.length ? (
            <>
              {" "}
              trong tổng số{" "}
              <strong className="font-semibold text-[var(--fg)] tabular-nums">
                {total}
              </strong>
            </>
          ) : null}{" "}
          sản phẩm
        </span>
        {hasMore && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onLoadMore}
            disabled={isLoadingMore}
          >
            {isLoadingMore ? "Đang tải..." : "Tải thêm"}
          </Button>
        )}
      </div>
    </div>
  );
}
