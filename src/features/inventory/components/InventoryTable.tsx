import { Button, Pagination } from "@/components/ui";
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
  if (isLoading) {
    return (
      <div className="bg-[var(--surface)] border border-[var(--line)] rounded-lg overflow-hidden">
        <div className="py-16 text-center text-[13px] text-[var(--muted)]">
          Đang tải dữ liệu tồn kho...
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-[var(--surface)] border border-[var(--line)] rounded-lg overflow-hidden">
        <div className="py-16 text-center text-[13px] text-[var(--muted)]">
          Không có biến thể nào phù hợp.
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[var(--surface)] border border-[var(--line)] rounded-lg overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-[13px] border-collapse min-w-[760px]">
          <thead>
            <tr className="bg-[var(--subtle)] border-b border-[var(--line)] text-xs text-[var(--muted)] font-medium">
              <th className="h-9 px-3.5 whitespace-nowrap">SKU</th>
              <th className="h-9 px-3.5 whitespace-nowrap">Sản phẩm</th>
              <th className="h-9 px-3.5 whitespace-nowrap text-right">Tồn kho</th>
              <th className="h-9 px-3.5 whitespace-nowrap text-right">Đang giữ</th>
              <th className="h-9 px-3.5 whitespace-nowrap text-right">Có thể bán</th>
              <th className="h-9 px-3.5 whitespace-nowrap text-right w-24">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line)]">
            {items.map((item) => (
              <tr
                key={item.id}
                data-testid={`inventory-row-${item.id}`}
                className="hover:bg-[var(--subtle)] transition-colors"
              >
                {/* SKU Code */}
                <td className="px-3.5 py-2.5 font-mono text-xs font-semibold text-[var(--fg)]">
                  {item.skuCode}
                </td>

                {/* Product Name */}
                <td className="px-3.5 py-2.5 font-medium text-[var(--fg)]">
                  {item.productName}
                </td>

                {/* Total Stock */}
                <td className="px-3.5 py-2.5 text-right tabular-nums text-[var(--fg)]">
                  {item.totalStock.toLocaleString("vi-VN")}
                </td>

                {/* Reserved */}
                <td className="px-3.5 py-2.5 text-right tabular-nums text-[var(--muted)]">
                  {item.reserved.toLocaleString("vi-VN")}
                </td>

                {/* Available */}
                <td className="px-3.5 py-2.5 text-right whitespace-nowrap">
                  <span className="font-semibold tabular-nums text-[var(--fg)]">
                    {item.available.toLocaleString("vi-VN")}
                  </span>
                  <StockStatusBadge available={item.available} />
                </td>

                {/* Actions */}
                <td className="px-3.5 py-2.5 text-right whitespace-nowrap">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onAdjust(item)}
                    aria-label={`Điều chỉnh tồn kho ${item.skuCode}`}
                  >
                    Điều chỉnh
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <Pagination
        page={page}
        limit={limit}
        total={total}
        onPageChange={onPageChange}
        onLimitChange={onLimitChange}
      />
    </div>
  );
}
