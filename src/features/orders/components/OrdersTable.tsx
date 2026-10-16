import { useState, useMemo } from "react";
import { Icon } from "@/components/common/Icon";
import {
  Button,
  Checkbox,
  DropdownMenu,
  Pagination,
  type DropdownMenuItem,
} from "@/components/ui";
import { formatCurrency, formatDate } from "@/utils/format";
import { PAYMENT_LABELS, type Order } from "../types/order.types";
import { OrderStatusBadge } from "./OrderStatusBadge";

export interface OrdersTableProps {
  orders: Order[];
  isLoading?: boolean;
  onSelectOrder: (order: Order) => void;
  onShipOrder: (order: Order) => void;
  onDeliverOrder: (order: Order) => void;
  onBulkDispatch: (ids: string[], targetStatus: "SHIPPING" | "DELIVERED") => void;
  isPending?: boolean;
  page?: number;
  limit?: number;
  onPageChange?: (page: number) => void;
  onLimitChange?: (limit: number) => void;
}

export function OrdersTable({
  orders,
  isLoading,
  onSelectOrder,
  onShipOrder,
  onDeliverOrder,
  onBulkDispatch,
  isPending = false,
  page: controlledPage,
  limit: controlledLimit,
  onPageChange,
  onLimitChange,
}: OrdersTableProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Internal pagination fallback if not controlled
  const [internalPage, setInternalPage] = useState(1);
  const [internalLimit, setInternalLimit] = useState(10);

  const currentPage = controlledPage ?? internalPage;
  const currentLimit = controlledLimit ?? internalLimit;

  const handlePageChange = (p: number) => {
    if (onPageChange) {
      onPageChange(p);
    } else {
      setInternalPage(p);
    }
  };

  const handleLimitChange = (l: number) => {
    if (onLimitChange) {
      onLimitChange(l);
    } else {
      setInternalLimit(l);
      setInternalPage(1);
    }
  };

  // Slice orders for current page if client-side
  const paginatedOrders = useMemo(() => {
    if (controlledPage !== undefined) {
      return orders;
    }
    const start = (currentPage - 1) * currentLimit;
    return orders.slice(start, start + currentLimit);
  }, [orders, controlledPage, currentPage, currentLimit]);

  const allSelected =
    paginatedOrders.length > 0 && selectedIds.length === paginatedOrders.length;
  const isIndeterminate =
    selectedIds.length > 0 && selectedIds.length < paginatedOrders.length;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginatedOrders.map((o) => o.id));
    }
  };

  const toggleSelectRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleBulkAction = (targetStatus: "SHIPPING" | "DELIVERED") => {
    const validIds = orders
      .filter((o) => selectedIds.includes(o.id))
      .filter((o) =>
        targetStatus === "SHIPPING"
          ? o.status === "CONFIRMED"
          : o.status === "SHIPPING"
      )
      .map((o) => o.id);

    if (validIds.length === 0) return;
    onBulkDispatch(validIds, targetStatus);
    setSelectedIds([]);
  };

  return (
    <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--fg)] shadow-xs">
      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="flex items-center justify-between gap-3 px-4 py-2 bg-[var(--accent-soft)] border-b border-[var(--line)] text-xs first:rounded-t-xl">
          <span className="font-semibold text-[var(--accent-text)]">
            Đã chọn {selectedIds.length} đơn hàng
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={isPending}
              onClick={() => handleBulkAction("SHIPPING")}
            >
              Giao hàng loạt
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={isPending}
              onClick={() => handleBulkAction("DELIVERED")}
            >
              Xác nhận đã giao hàng loạt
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
                  aria-label="Chọn tất cả đơn hàng"
                />
              </th>
              <th className="py-2.5 px-3 font-semibold text-[var(--fg)]">
                Mã đơn
              </th>
              <th className="py-2.5 px-3">Khách hàng</th>
              <th className="py-2.5 px-3">Sản phẩm</th>
              <th className="py-2.5 px-3 text-right">Tổng tiền</th>
              <th className="py-2.5 px-3">Thanh toán</th>
              <th className="py-2.5 px-3">Trạng thái</th>
              <th className="py-2.5 px-3">Thời gian</th>
              <th className="py-2.5 px-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line)]">
            {isLoading ? (
              <tr>
                <td
                  colSpan={9}
                  className="py-12 text-center text-xs text-[var(--muted)]"
                >
                  Đang tải danh sách đơn hàng…
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="py-12 text-center text-xs text-[var(--muted)]"
                >
                  Không tìm thấy đơn hàng nào phù hợp.
                </td>
              </tr>
            ) : (
              paginatedOrders.map((o) => {
                const isSelected = selectedIds.includes(o.id);
                const itemCount = o.items.reduce(
                  (sum, it) => sum + it.quantity,
                  0
                );
                const primaryItem = o.items[0];

                const menuItems: DropdownMenuItem[] = [
                  {
                    key: "detail",
                    label: "Xem chi tiết",
                    icon: (
                      <Icon
                        name="orders"
                        size={14}
                        className="text-[var(--muted)]"
                      />
                    ),
                    onClick: () => onSelectOrder(o),
                  },
                  ...(o.status === "CONFIRMED"
                    ? [
                        {
                          key: "ship",
                          label: "Giao hàng",
                          icon: <Icon name="truck" size={14} />,
                          dividerBefore: true,
                          onClick: () => onShipOrder(o),
                        },
                      ]
                    : []),
                  ...(o.status === "SHIPPING"
                    ? [
                        {
                          key: "deliver",
                          label: "Xác nhận đã giao",
                          icon: (
                            <Icon
                              name="check"
                              size={14}
                              className="text-[var(--ok)]"
                            />
                          ),
                          dividerBefore: true,
                          onClick: () => onDeliverOrder(o),
                        },
                      ]
                    : []),
                ];

                return (
                  <tr
                    key={o.id}
                    onClick={() => onSelectOrder(o)}
                    className={`hover:bg-[var(--subtle)] transition-colors cursor-pointer ${
                      isSelected ? "bg-[var(--accent-soft)]/40" : ""
                    }`}
                  >
                    <td
                      className="py-2.5 px-3 text-center"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Checkbox
                        checked={isSelected}
                        onChange={() => toggleSelectRow(o.id)}
                        aria-label={`Chọn đơn hàng #${o.shortCode}`}
                      />
                    </td>
                    <td className="py-2.5 px-3 font-mono font-medium text-[var(--fg)]">
                      #{o.shortCode}
                    </td>
                    <td className="py-2.5 px-3">
                      <div>
                        <p className="font-semibold text-[var(--fg)]">
                          {o.customerName}
                        </p>
                        {o.customerPhone && (
                          <p className="text-[11px] text-[var(--muted)]">
                            {o.customerPhone}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="max-w-[220px]">
                        <p className="truncate text-[var(--fg)] font-medium">
                          {primaryItem?.name || "Chi tiết đơn hàng"}
                        </p>
                        <p className="text-[11px] text-[var(--muted)]">
                          {itemCount} sản phẩm
                        </p>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-right font-medium text-[var(--fg)] whitespace-nowrap tabular-nums">
                      {formatCurrency(o.totalAmount)}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <span className="text-[11px] text-[var(--muted)] font-medium">
                        {PAYMENT_LABELS[o.paymentMethod] || o.paymentMethod}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <OrderStatusBadge status={o.status} />
                    </td>
                    <td className="py-2.5 px-3 text-[var(--muted)] whitespace-nowrap tabular-nums">
                      {formatDate(o.createdAt)}
                    </td>

                    {/* Actions Menu */}
                    <td
                      className="py-2.5 px-3 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1">
                        {o.status === "CONFIRMED" && (
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={isPending}
                            onClick={() => onShipOrder(o)}
                            title="Chuyển sang đang giao"
                          >
                            <Icon name="truck" size={14} />
                            <span>Giao hàng</span>
                          </Button>
                        )}

                        {o.status === "SHIPPING" && (
                          <Button
                            variant="secondary"
                            size="sm"
                            disabled={isPending}
                            onClick={() => onDeliverOrder(o)}
                            title="Xác nhận đã giao hàng thành công"
                          >
                            <Icon name="check" size={14} />
                            <span>Đã giao</span>
                          </Button>
                        )}

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onSelectOrder(o)}
                          title="Xem chi tiết đơn"
                        >
                          <span>Chi tiết</span>
                        </Button>

                        <DropdownMenu
                          placement="auto"
                          align="right"
                          items={menuItems}
                          trigger={
                            <Button
                              variant="icon"
                              size="sm"
                              aria-label={`Thao tác khác cho #${o.shortCode}`}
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

      {/* Pagination Footer */}
      <Pagination
        page={currentPage}
        limit={currentLimit}
        total={orders.length}
        onPageChange={handlePageChange}
        onLimitChange={handleLimitChange}
      />
    </div>
  );
}
