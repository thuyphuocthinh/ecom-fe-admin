import { PERMISSIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { Button, Image, Pagination, Table } from "@/components/ui";
import { StockStatusBadge } from "./StockStatusBadge";
import type { InventoryItem } from "../types/inventory.types";

export interface InventoryTableProps {
  items: InventoryItem[];
  isLoading?: boolean;
  onAdjust: (item: InventoryItem) => void;
  /** Rows of all pages that match: the backend counts them */
  total: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
}

export function InventoryTable({
  items,
  isLoading = false,
  onAdjust,
  total,
  page,
  limit,
  onPageChange,
  onLimitChange,
}: InventoryTableProps) {
  const { hasPermission } = usePermission();
  const canAdjust = hasPermission(PERMISSIONS.inventory.adjust);

  return (
    <Table
      items={items}
      key={`${page}-${limit}`}
      className="flex-1 min-h-0"
    >
      <Table.Container tableClassName="w-full text-left text-[13px] border-collapse min-w-[760px]">
        <Table.Header rowClassName="bg-[var(--subtle)] border-b border-[var(--line)] text-xs text-[var(--muted)] font-medium">
          <Table.Head className="h-9 px-3.5 whitespace-nowrap">SKU</Table.Head>
          <Table.Head className="h-9 px-3.5 whitespace-nowrap">Sản phẩm</Table.Head>
          <Table.Head className="h-9 px-3.5 whitespace-nowrap text-right">Tồn kho</Table.Head>
          <Table.Head className="h-9 px-3.5 whitespace-nowrap text-right">Đang giữ</Table.Head>
          <Table.Head className="h-9 px-3.5 whitespace-nowrap text-right">Có thể bán</Table.Head>
          <Table.Head className="h-9 px-3.5 whitespace-nowrap text-right w-24">Thao tác</Table.Head>
        </Table.Header>

        <Table.Body
          isLoading={isLoading}
          loadingMessage="Đang tải dữ liệu tồn kho..."
          emptyMessage="Không có biến thể nào phù hợp."
          colSpan={6}
        >
          {(item: InventoryItem) => (
            <Table.Row
              key={item.id}
              id={item.id}
              data-testid={`inventory-row-${item.id}`}
            >
              {/* SKU Code */}
              <Table.Cell className="px-3.5 py-2.5 font-mono text-xs font-semibold text-[var(--fg)]">
                {item.skuCode}
              </Table.Cell>

              {/* Product Name */}
              <Table.Cell className="px-3.5 py-2.5 font-medium text-[var(--fg)]">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded border border-[var(--line)] bg-[var(--surface)] shrink-0 overflow-hidden flex items-center justify-center">
                    <Image
                      src={item.productThumbnail}
                      alt={item.productName}
                      className="w-full h-full object-cover"
                      fallbackIcon="inventory"
                    />
                  </div>
                  <span className="truncate">{item.productName}</span>
                </div>
              </Table.Cell>

              {/* Total Stock */}
              <Table.Cell className="px-3.5 py-2.5 text-right tabular-nums text-[var(--fg)]">
                {item.totalStock.toLocaleString("vi-VN")}
              </Table.Cell>

              {/* Reserved */}
              <Table.Cell className="px-3.5 py-2.5 text-right tabular-nums text-[var(--muted)]">
                {item.reserved.toLocaleString("vi-VN")}
              </Table.Cell>

              {/* Available */}
              <Table.Cell className="px-3.5 py-2.5 text-right whitespace-nowrap">
                <span className="font-semibold tabular-nums text-[var(--fg)]">
                  {item.available.toLocaleString("vi-VN")}
                </span>
                <StockStatusBadge available={item.available} />
              </Table.Cell>

              {/* Actions */}
              <Table.Cell className="px-3.5 py-2.5 text-right whitespace-nowrap">
                {canAdjust && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onAdjust(item)}
                    aria-label={`Điều chỉnh tồn kho ${item.skuCode}`}
                  >
                    Điều chỉnh
                  </Button>
                )}
              </Table.Cell>
            </Table.Row>
          )}
        </Table.Body>
      </Table.Container>

      {/* Pagination Footer */}
      {!isLoading && items.length > 0 && (
        <Pagination
          page={page}
          limit={limit}
          total={total}
          onPageChange={onPageChange}
          onLimitChange={onLimitChange}
        />
      )}
    </Table>
  );
}
