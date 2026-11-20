import { Icon } from "@/components/common/Icon";
import {
  Badge,
  type BadgeTone,
  Button,
  DropdownMenu,
  Image,
  type DropdownMenuItem,
  Table,
} from "@/components/ui";
import { formatCurrency, formatDateTime } from "@/utils/format";
import type { Product, ProductStatus } from "../types/product.types";

export interface ProductTableProps {
  products: Product[];
  isLoading?: boolean;
  onSelectProduct?: (product: Product) => void;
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
  onSelectProduct,
  onEditProduct,
  onOpenSkuDialog,
  onBulkStatusChange,
  total,
  hasMore,
  isLoadingMore = false,
  onLoadMore,
}: ProductTableProps) {
  return (
    <Table items={products} className="flex-1 min-h-0">
      {/* Bulk Action Bar (when rows are selected) */}
      <Table.BulkBar>
        {({ selectedIds, selectedCount, clearSelection }) => (
          <>
            <span className="font-semibold text-[var(--accent-text)]">
              Đã chọn {selectedCount} sản phẩm
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  onBulkStatusChange(selectedIds, "PUBLISHED");
                  clearSelection();
                }}
              >
                Đăng bán
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  onBulkStatusChange(selectedIds, "DRAFT");
                  clearSelection();
                }}
              >
                Gỡ bán
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  onBulkStatusChange(selectedIds, "ARCHIVED");
                  clearSelection();
                }}
              >
                Lưu trữ
              </Button>
            </div>
          </>
        )}
      </Table.BulkBar>

      {/* Table Container */}
      <Table.Container>
        <Table.Header>
          <Table.Head type="select" ariaLabel="Chọn tất cả sản phẩm" />
          <Table.Head className="font-semibold text-[var(--fg)]">
            Sản phẩm
          </Table.Head>
          <Table.Head>Danh mục</Table.Head>
          <Table.Head>Biến thể</Table.Head>
          <Table.Head>Trạng thái</Table.Head>
          <Table.Head className="text-right">Khoảng giá</Table.Head>
          <Table.Head>Thời gian</Table.Head>
          <Table.Head className="text-right">Thao tác</Table.Head>
        </Table.Header>

        <Table.Body
          isLoading={isLoading}
          loadingMessage="Đang tải danh sách sản phẩm…"
          emptyMessage="Không tìm thấy sản phẩm nào phù hợp."
          colSpan={8}
        >
          {(p: Product) => {
            const menuItems: DropdownMenuItem[] = [
              ...(onSelectProduct
                ? [
                    {
                      key: "detail",
                      label: "Xem chi tiết",
                      icon: <Icon name="info" size={14} className="text-[var(--muted)]" />,
                      onClick: () => onSelectProduct(p),
                    },
                  ]
                : []),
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
              <Table.Row key={p.id} id={p.id}>
                <Table.Cell
                  type="select"
                  itemId={p.id}
                  ariaLabel={`Chọn sản phẩm ${p.name}`}
                />
                <Table.Cell>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-md border border-[var(--line)] bg-[var(--subtle)] shrink-0 flex items-center justify-center overflow-hidden">
                      <Image
                        src={p.thumbnail}
                        alt={p.name}
                        className="w-full h-full object-cover"
                        fallbackIcon="products"
                      />
                    </div>
                    <div className="min-w-0">
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => (onSelectProduct ? onSelectProduct(p) : onEditProduct(p))}
                        className="!h-auto !p-0 font-semibold text-[var(--fg)] hover:text-[var(--accent)] hover:underline text-left cursor-pointer justify-start"
                      >
                        <span className="truncate">{p.name}</span>
                      </Button>
                    </div>
                  </div>
                </Table.Cell>
                <Table.Cell className="text-[var(--muted)] whitespace-nowrap">
                  {p.categoryName || "Chưa phân loại"}
                </Table.Cell>
                <Table.Cell>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => onOpenSkuDialog(p)}
                    className="!h-auto !p-0 font-medium text-[var(--accent-text)] hover:underline cursor-pointer"
                  >
                    {p.skus.length} biến thể
                  </Button>
                </Table.Cell>
                <Table.Cell className="whitespace-nowrap">
                  {getStatusBadge(p.status)}
                </Table.Cell>
                <Table.Cell className="text-right font-medium text-[var(--fg)] whitespace-nowrap tabular-nums">
                  {getPriceDisplay(p)}
                </Table.Cell>
                <Table.Cell className="text-[var(--muted)] whitespace-nowrap tabular-nums">
                  {formatDateTime(p.createdAt)}
                </Table.Cell>

                {/* Actions Menu */}
                <Table.Cell className="text-right">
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
                </Table.Cell>
              </Table.Row>
            );
          }}
        </Table.Body>
      </Table.Container>

      {/* Footer: the list is read by cursor, so there are no page numbers, only "load more" */}
      <div className="shrink-0 flex items-center justify-between gap-3 px-4 py-3 border-t border-[var(--line)] text-xs text-[var(--muted)]">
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
    </Table>
  );
}
