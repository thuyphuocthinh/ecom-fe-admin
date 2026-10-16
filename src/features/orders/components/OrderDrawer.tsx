import { useEffect } from "react";
import { Icon } from "@/components/common/Icon";
import { Badge, type BadgeTone, Button } from "@/components/ui";
import { formatCurrency, formatDate } from "@/utils/format";
import { PAYMENT_LABELS, type Order, type OrderStatus } from "../types/order.types";

export interface OrderDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order | null;
  onShipOrder: (order: Order) => void;
  onDeliverOrder: (order: Order) => void;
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

const STEP_NAMES = ["Đặt hàng", "Xác nhận", "Đang giao", "Đã giao"] as const;

export function OrderDrawer({
  isOpen,
  onClose,
  order,
  onShipOrder,
  onDeliverOrder,
  isPending = false,
}: OrderDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !order) return null;

  const currentStep =
    order.status === "CONFIRMED"
      ? 1
      : order.status === "SHIPPING"
      ? 2
      : order.status === "DELIVERED"
      ? 3
      : -1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="orderDrawerTitle"
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[480px] h-full bg-[var(--surface)] text-[var(--fg)] border-l border-[var(--line)] shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 h-14 shrink-0 flex items-center justify-between border-b border-[var(--line)]">
          <div className="flex items-center gap-2.5">
            <h2 id="orderDrawerTitle" className="text-sm font-semibold tabular-nums text-[var(--fg)]">
              Đơn #{order.shortCode}
            </h2>
            {getStatusBadge(order.status)}
          </div>
          <Button
            type="button"
            variant="icon"
            size="sm"
            onClick={onClose}
            aria-label="Đóng"
            className="-mr-1 text-[var(--muted)] hover:text-[var(--fg)]"
          >
            <Icon name="x" size={16} />
          </Button>
        </div>

        {/* Body Content */}
        <div className="p-5 space-y-5 overflow-y-auto flex-1 text-xs">
          {/* Stepper / Timeline */}
          {order.status === "CANCELLED" ? (
            <p className="text-[13px] px-3 py-2 rounded-md bg-[var(--bad-bg)] text-[var(--bad)] font-medium">
              Đơn này đã bị hủy.
            </p>
          ) : (
            <ol className="flex items-start">
              {STEP_NAMES.map((name, i) => {
                const isPassed = i < currentStep;
                const isCurrent = i === currentStep;
                const isCompletedOrCurrent = i <= currentStep;

                return (
                  <li key={name} className="flex-1 flex flex-col items-center text-center relative">
                    {i > 0 && (
                      <span
                        className={`absolute top-3 right-1/2 w-full h-px ${
                          isCompletedOrCurrent ? "bg-[var(--accent)]" : "bg-[var(--line-strong)]"
                        }`}
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className={`relative w-6 h-6 rounded-full grid place-items-center text-[11px] font-medium transition-colors ${
                        isCompletedOrCurrent
                          ? "bg-[var(--accent)] text-white"
                          : "bg-[var(--subtle)] text-[var(--muted)] border border-[var(--line-strong)]"
                      }`}
                    >
                      {isPassed ? <Icon name="check" size={13} /> : i + 1}
                    </span>
                    <span
                      className={`mt-1.5 text-xs ${
                        isCurrent ? "font-semibold text-[var(--fg)]" : "text-[var(--muted)]"
                      }`}
                    >
                      {name}
                      {isCurrent && <span className="sr-only"> (hiện tại)</span>}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}

          {/* Customer & Delivery Details */}
          <dl className="grid grid-cols-2 gap-3 p-3.5 rounded-lg border border-[var(--line)] bg-[var(--subtle)]/50">
            <div>
              <dt className="text-xs text-[var(--muted)]">Khách hàng</dt>
              <dd className="mt-0.5 text-[13px] font-medium text-[var(--fg)]">
                {order.customerName}
                <div className="text-xs text-[var(--muted)] font-normal tabular-nums">
                  {order.customerPhone}
                </div>
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--muted)]">Ngày đặt</dt>
              <dd className="mt-0.5 text-[13px] tabular-nums text-[var(--fg)]">
                {formatDate(order.createdAt)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--muted)]">Thanh toán</dt>
              <dd className="mt-0.5 text-[13px] text-[var(--fg)]">
                {PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--muted)]">Giao đến</dt>
              <dd className="mt-0.5 text-[13px] text-[var(--fg)]">
                {order.shippingAddress}
              </dd>
            </div>
          </dl>

          {/* Order Items Table */}
          <div className="rounded-lg border border-[var(--line)] overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--line)] bg-[var(--subtle)] text-[var(--muted)]">
                  <th className="py-2 px-3 font-medium">Sản phẩm</th>
                  <th className="py-2 px-3 font-medium text-right w-14">SL</th>
                  <th className="py-2 px-3 font-medium text-right w-24">Thành tiền</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {order.items.map((it, idx) => (
                  <tr key={it.sku || idx} className="hover:bg-[var(--subtle)]/50">
                    <td className="py-2.5 px-3">
                      <div className="font-medium text-[var(--fg)]">{it.name}</div>
                      <div className="text-[11px] text-[var(--muted)] font-mono">
                        {it.sku} · {formatCurrency(it.price)}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-[var(--fg)]">
                      {it.quantity}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums font-medium text-[var(--fg)]">
                      {formatCurrency(it.price * it.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Total Amount Summary */}
          <div className="flex items-center justify-between pt-2 border-t border-[var(--line)]">
            <span className="text-[13px] text-[var(--muted)] font-medium">Tổng cộng</span>
            <span className="text-base font-semibold tabular-nums text-[var(--fg)]">
              {formatCurrency(order.totalAmount)}
            </span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3 shrink-0 border-t border-[var(--line)] flex justify-end gap-2 bg-[var(--surface)]">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
          >
            Đóng
          </Button>

          {order.status === "CONFIRMED" && (
            <Button
              type="button"
              variant="primary"
              disabled={isPending}
              onClick={() => onShipOrder(order)}
            >
              <Icon name="truck" size={14} />
              <span>Giao hàng</span>
            </Button>
          )}

          {order.status === "SHIPPING" && (
            <Button
              type="button"
              variant="primary"
              disabled={isPending}
              onClick={() => onDeliverOrder(order)}
            >
              <Icon name="check" size={14} />
              <span>Xác nhận đã giao</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
