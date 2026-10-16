import { useState } from "react";
import { Icon } from "@/components/common/Icon";
import { Badge, type BadgeTone, Button, Checkbox } from "@/components/ui";
import { formatCurrency, formatDate } from "@/utils/format";
import { PAYMENT_LABELS, type Order, type OrderStatus } from "../types/order.types";

export interface OrdersTableProps {
  orders: Order[];
  isLoading?: boolean;
  onSelectOrder: (order: Order) => void;
  onShipOrder: (order: Order) => void;
  onDeliverOrder: (order: Order) => void;
  onBulkDispatch: (ids: string[], targetStatus: "SHIPPING" | "DELIVERED") => void;
  isPending?: boolean;
}

function getStatusBadge(status: OrderStatus) {
  let tone: BadgeTone = "neutral";
  let label = "Đang xử lý";

  switch (status) {
    case "CONFIRMED":
      tone = "warn";
      label = "Chờ giao";
      break;
    case "SHIPPING":
      tone = "info";
      label = "Đang giao";
      break;
    case "DELIVERED":
      tone = "ok";
      label = "Đã giao";
      break;
    case "CANCELLED":
      tone = "bad";
      label = "Đã hủy";
      break;
  }

  return <Badge tone={tone}>{label}</Badge>;
}

export function OrdersTable({
  orders,
  isLoading,
  onSelectOrder,
  onShipOrder,
  onDeliverOrder,
  onBulkDispatch,
  isPending = false,
}: OrdersTableProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  const allSelected = orders.length > 0 && selectedIds.length === orders.length;
  const isIndeterminate = selectedIds.length > 0 && selectedIds.length < orders.length;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(orders.map((o) => o.id));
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
        targetStatus === "SHIPPING" ? o.status === "CONFIRMED" : o.status === "SHIPPING"
      )
      .map((o) => o.id);

    if (validIds.length === 0) return;
    onBulkDispatch(validIds, targetStatus);
    setSelectedIds([]);
  };

  return (
    <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--fg)] shadow-xs overflow-hidden">
      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="flex items-center justify-between gap-3 px-4 py-2 bg-[var(--accent-soft)] border-b border-[var(--line)] text-xs">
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
              <Icon name="truck" size={14} />
              <span>Giao hàng</span>
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={isPending}
              onClick={() => handleBulkAction("DELIVERED")}
            >
              <Icon name="check" size={14} />
              <span>Xác nhận đã giao</span>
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
        <table className="w-full text-left text-xs min-w-[880px]">
          <thead>
            <tr className="border-b border-[var(--line)] bg-[var(--subtle)] text-[var(--muted)]">
              <th className="py-2.5 px-3 w-10">
                <Checkbox
                  aria-label="Chọn tất cả đơn hàng"
                  checked={allSelected}
                  indeterminate={isIndeterminate}
                  onChange={toggleSelectAll}
                />
              </th>
              <th className="py-2.5 px-3 font-medium">Đơn hàng</th>
              <th className="py-2.5 px-3 font-medium">Ngày đặt</th>
              <th className="py-2.5 px-3 font-medium">Khách hàng</th>
              <th className="py-2.5 px-3 font-medium">Thanh toán</th>
              <th className="py-2.5 px-3 font-medium">Trạng thái</th>
              <th className="py-2.5 px-3 font-medium text-right">Tổng tiền</th>
              <th className="py-2.5 px-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line)]">
            {isLoading ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-[var(--muted)]">
                  Đang tải danh sách đơn hàng…
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-[var(--muted)]">
                  Không có đơn hàng nào phù hợp với bộ lọc.
                </td>
              </tr>
            ) : (
              orders.map((o) => {
                const isSelected = selectedIds.includes(o.id);
                const isMenuOpen = activeMenuId === o.id;

                return (
                  <tr
                    key={o.id}
                    aria-selected={isSelected}
                    className={`transition-colors hover:bg-[var(--subtle)] cursor-pointer ${
                      isSelected ? "bg-[var(--accent-soft)]/50" : ""
                    }`}
                    onClick={() => onSelectOrder(o)}
                  >
                    {/* Checkbox */}
                    <td
                      className="py-2.5 px-3"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Checkbox
                        aria-label={`Chọn đơn hàng #${o.shortCode}`}
                        checked={isSelected}
                        onChange={() => toggleSelectRow(o.id)}
                      />
                    </td>

                    {/* Order Code */}
                    <td className="py-2.5 px-3">
                      <span className="font-semibold tabular-nums text-[var(--accent-text)] hover:underline">
                        #{o.shortCode}
                      </span>
                    </td>

                    {/* Created Date */}
                    <td className="py-2.5 px-3 text-[var(--muted)] tabular-nums whitespace-nowrap">
                      {formatDate(o.createdAt)}
                    </td>

                    {/* Customer */}
                    <td className="py-2.5 px-3">
                      <div className="font-medium text-[var(--fg)]">{o.customerName}</div>
                      <div className="text-[11px] text-[var(--muted)] tabular-nums">
                        {o.customerPhone}
                      </div>
                    </td>

                    {/* Payment Method */}
                    <td className="py-2.5 px-3 text-[var(--muted)] whitespace-nowrap">
                      {PAYMENT_LABELS[o.paymentMethod] || o.paymentMethod}
                    </td>

                    {/* Status Badge */}
                    <td className="py-2.5 px-3">{getStatusBadge(o.status)}</td>

                    {/* Total Amount */}
                    <td className="py-2.5 px-3 text-right font-semibold tabular-nums text-[var(--fg)] whitespace-nowrap">
                      {formatCurrency(o.totalAmount)}
                    </td>

                    {/* Action Buttons */}
                    <td
                      className="py-2.5 px-3 text-right relative"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="inline-flex items-center gap-1.5 justify-end">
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

                        <div className="relative">
                          <Button
                            variant="icon"
                            size="sm"
                            aria-label={`Thao tác cho đơn #${o.shortCode}`}
                            onClick={() => setActiveMenuId(isMenuOpen ? null : o.id)}
                          >
                            <Icon name="ellipsis" size={14} />
                          </Button>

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
                                    onSelectOrder(o);
                                  }}
                                  className="w-full text-left px-2.5 py-1.5 rounded-md text-xs hover:bg-[var(--subtle)] flex items-center gap-2 cursor-pointer"
                                >
                                  <Icon name="orders" size={14} className="text-[var(--muted)]" />
                                  <span>Xem chi tiết</span>
                                </button>

                                {o.status === "CONFIRMED" && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setActiveMenuId(null);
                                      onShipOrder(o);
                                    }}
                                    className="w-full text-left px-2.5 py-1.5 rounded-md text-xs hover:bg-[var(--subtle)] text-[var(--accent-text)] flex items-center gap-2 cursor-pointer"
                                  >
                                    <Icon name="truck" size={14} />
                                    <span>Giao hàng</span>
                                  </button>
                                )}

                                {o.status === "SHIPPING" && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setActiveMenuId(null);
                                      onDeliverOrder(o);
                                    }}
                                    className="w-full text-left px-2.5 py-1.5 rounded-md text-xs hover:bg-[var(--subtle)] text-[var(--ok)] flex items-center gap-2 cursor-pointer"
                                  >
                                    <Icon name="check" size={14} />
                                    <span>Xác nhận đã giao</span>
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
