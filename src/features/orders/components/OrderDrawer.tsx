import { useState } from "react";
import { PERMISSIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { Icon } from "@/components/common/Icon";
import { Button, Image, Drawer, Badge } from "@/components/ui";
import { formatCurrency, formatDate } from "@/utils/format";
import { useOrderDetailQuery } from "../hooks/useOrdersQuery";
import { PAYMENT_LABELS } from "../types/order.types";
import { OrderStatusBadge } from "./OrderStatusBadge";
import { CancelOrderDialog } from "./CancelOrderDialog";
import { ShipOrderDialog } from "./ShipOrderDialog";
import type { ShipOrderPayload } from "../services/order.service";

export interface OrderDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  orderId: string | null;
  onShipOrder?: (orderId: string, payload?: ShipOrderPayload) => Promise<void> | void;
  onDeliverOrder?: (orderId: string) => void;
  onCancelOrder?: (orderId: string, reason: string) => Promise<void> | void;
  isPending?: boolean;
}

const STEP_NAMES = ["Đặt hàng", "Xác nhận", "Đang giao", "Đã giao"] as const;

const ORDER_STATUS_STEPS: Record<string, number> = {
  CONFIRMED: 1,
  SHIPPING: 2,
  DELIVERED: 3,
};

export function OrderDrawer({
  isOpen,
  onClose,
  orderId,
  onShipOrder,
  onDeliverOrder,
  onCancelOrder,
  isPending = false,
}: OrderDrawerProps) {
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [isShipModalOpen, setIsShipModalOpen] = useState(false);
  const { data: order, isLoading, isError, refetch } =
    useOrderDetailQuery(orderId);
  const { hasPermission } = usePermission();
  const canUpdateStatus = hasPermission(PERMISSIONS.orders.updateStatus);
  const canCancelOrder = hasPermission(PERMISSIONS.orders.cancel);

  if (!isOpen || !orderId) return null;

  const currentStep = ORDER_STATUS_STEPS[order?.status || ""] ?? -1;

  const footerContent = order && (
    <>
      <Button type="button" variant="secondary" onClick={onClose}>
        Đóng
      </Button>

      {canCancelOrder &&
        (order.status === "PENDING" || order.status === "CONFIRMED") &&
        onCancelOrder && (
          <Button
            type="button"
            variant="danger-ghost"
            disabled={isPending}
            onClick={() => setIsCancelModalOpen(true)}
          >
            <Icon name="x" size={14} />
            <span>Hủy đơn</span>
          </Button>
        )}

      {canUpdateStatus && order.status === "CONFIRMED" && onShipOrder && (
        <Button
          type="button"
          variant="primary"
          disabled={isPending}
          onClick={() => setIsShipModalOpen(true)}
        >
          <Icon name="truck" size={14} />
          <span>Giao hàng</span>
        </Button>
      )}

      {canUpdateStatus && order.status === "SHIPPING" && onDeliverOrder && (
        <Button
          type="button"
          variant="primary"
          disabled={isPending}
          onClick={() => onDeliverOrder(order.id)}
        >
          <Icon name="check" size={14} />
          <span>Xác nhận đã giao</span>
        </Button>
      )}
    </>
  );

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title={`Đơn #${order?.shortCode || "..."}`}
      badge={order && <OrderStatusBadge status={order.status} />}
      footer={footerContent}
    >
      {isLoading && (
        <div className="flex flex-col items-center justify-center py-20 text-[var(--muted)] gap-2">
          <span className="w-5 h-5 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
          <span>Đang tải chi tiết đơn hàng...</span>
        </div>
      )}

      {!isLoading && (isError || !order) && (
        <div className="flex flex-col items-center justify-center py-16 text-center gap-3">
          <p className="text-xs text-[var(--muted)]">
            Không tìm thấy đơn hàng hoặc không thể tải chi tiết đơn hàng.
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => void refetch()}
            >
              Thử lại
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={onClose}>
              Đóng
            </Button>
          </div>
        </div>
      )}

      {!isLoading && !isError && order && (
        <>
          {/* Stepper / Timeline */}
          {order.status === "CANCELLED" ? (
            <div className="p-3 rounded-md bg-[var(--bad-bg)] text-[var(--bad)] space-y-1">
              <div className="font-semibold text-[13px]">Đơn hàng này đã bị hủy</div>
              {order.timeline?.cancellationReason && (
                <div className="text-xs">Lý do: {order.timeline.cancellationReason}</div>
              )}
              {order.timeline?.cancelledAt && (
                <div className="text-[11px] text-[var(--bad)]/80">Thời gian hủy: {formatDate(order.timeline.cancelledAt)}</div>
              )}
            </div>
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
              <dt className="text-xs text-[var(--muted)]">Người nhận hàng</dt>
              <dd className="mt-0.5 text-[13px] font-medium text-[var(--fg)]">
                {order.shippingAddress?.recipientName || order.customer?.fullName}
                <div className="text-xs text-[var(--muted)] font-normal tabular-nums">
                  {order.shippingAddress?.phone || order.customer?.phone}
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
                {order.shippingAddress?.street}, {order.shippingAddress?.wardName}, {order.shippingAddress?.provinceName}
              </dd>
            </div>
          </dl>

          {/* GHN Shipment Package Card */}
          {order.shipment && (
            <div className="p-3.5 rounded-xl border border-[var(--line)] bg-[var(--surface-muted)] flex items-center justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <Badge tone="info">{order.shipment.carrier}</Badge>
                  <span className="font-mono text-sm font-bold text-[var(--fg)]">
                    {order.shipment.trackingCode}
                  </span>
                </div>
                <p className="text-[11px] text-[var(--muted)]">
                  COD: {order.shipment.codAmount > 0 ? formatCurrency(order.shipment.codAmount) : "Không thu (Đã thanh toán)"}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    const trackingUrl =
                      order.shipment?.trackingUrl ||
                      `https://tracking.ghn.dev/?order_code=${encodeURIComponent(order.shipment?.trackingCode ?? "")}`;
                    window.open(trackingUrl, "_blank", "noopener,noreferrer");
                  }}
                >
                  <Icon name="arrow-right" size={13} />
                  <span>Tra cứu</span>
                </Button>
                {order.shipment.printToken && (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      const printUrl =
                        order.shipment?.printA5Url ||
                        `https://dev-online-gateway.ghn.vn/a5/public-api/printA5?token=${encodeURIComponent(order.shipment?.printToken ?? "")}`;
                      window.open(printUrl, "_blank", "noopener,noreferrer");
                    }}
                  >
                    <Icon name="download" size={13} />
                    <span>In tem A5</span>
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* Order Items Table with Product Images */}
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
                    <td className="py-2.5 px-3 flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded border border-[var(--line)] bg-[var(--surface)] shrink-0 overflow-hidden">
                        <Image src={it.thumbnail} alt={it.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium text-[var(--fg)] truncate">{it.name}</div>
                        <div className="text-[11px] text-[var(--muted)] font-mono">
                          {it.sku} · {formatCurrency(it.price)}
                        </div>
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

          {/* Financial Summary */}
          <div className="space-y-1.5 pt-2 border-t border-[var(--line)] text-xs">
            <div className="flex justify-between text-[var(--muted)]">
              <span>Tạm tính tiền hàng</span>
              <span className="tabular-nums font-medium text-[var(--fg)]">{formatCurrency(order.subtotal || order.total)}</span>
            </div>
            {Boolean(order.shippingFee) && (
              <div className="flex justify-between text-[var(--muted)]">
                <span>Phí vận chuyển (GHN)</span>
                <span className="tabular-nums font-medium text-[var(--fg)]">+{formatCurrency(order.shippingFee!)}</span>
              </div>
            )}
            {Boolean(order.discountAmount) && (
              <div className="flex justify-between text-[var(--ok)]">
                <span>Giảm giá voucher {order.voucherCode ? `(${order.voucherCode})` : ""}</span>
                <span className="tabular-nums font-medium">-{formatCurrency(order.discountAmount)}</span>
              </div>
            )}
            <div className="flex items-center justify-between pt-2 border-t border-[var(--line)]">
              <span className="text-[13px] text-[var(--fg)] font-semibold">Tổng thanh toán</span>
              <span className="text-base font-bold tabular-nums text-[var(--accent)]">
                {formatCurrency(order.total)}
              </span>
            </div>
          </div>
        </>
      )}
      <CancelOrderDialog
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        orderId={order?.id ?? null}
        shortCode={order?.shortCode}
        onConfirm={async (reason) => {
          if (order && onCancelOrder) {
            await onCancelOrder(order.id, reason);
          }
        }}
        isSubmitting={isPending}
      />
      {order && (
        <ShipOrderDialog
          isOpen={isShipModalOpen}
          onClose={() => setIsShipModalOpen(false)}
          order={order}
          onConfirm={async (payload) => {
            if (onShipOrder) {
              await onShipOrder(order.id, payload);
              setIsShipModalOpen(false);
            }
          }}
          isSubmitting={isPending}
        />
      )}
    </Drawer>
  );
}
