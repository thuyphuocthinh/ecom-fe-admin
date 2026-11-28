import { Badge, type BadgeTone } from "@/components/ui";
import { formatCurrency, formatNumber } from "@/utils/format";
import type { OpsResultBundle } from "../types/ai-chat.types";

const ORDER_STATUS_TONES: Record<string, { label: string; tone: BadgeTone }> = {
  PENDING: { label: "Chờ xử lý", tone: "neutral" },
  CONFIRMED: { label: "Chờ giao", tone: "warn" },
  SHIPPING: { label: "Đang giao", tone: "info" },
  DELIVERED: { label: "Đã giao", tone: "ok" },
  CANCELLED: { label: "Đã hủy", tone: "bad" },
};

export interface AiOpsResultCardsProps {
  bundle: OpsResultBundle;
}

export function AiOpsResultCards({ bundle }: AiOpsResultCardsProps) {
  return (
    <div className="space-y-2">
      {bundle.orders && bundle.orders.length > 0 && (
        <div className="mt-2.5 rounded-md border border-[var(--line)] bg-[var(--bg)] divide-y divide-[var(--line)] overflow-hidden text-xs">
          {bundle.orders.map((order) => {
            const meta = ORDER_STATUS_TONES[order.status] ?? {
              label: order.status,
              tone: "neutral" as BadgeTone,
            };
            return (
              <div
                key={order.id}
                className="p-2.5 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="font-medium font-mono tabular-nums text-[var(--fg)]">
                    #{order.orderNumber}
                  </div>
                  <div className="text-[11px] text-[var(--muted)] truncate">
                    {[
                      order.customerName,
                      order.paymentMethod,
                      order.totalAmount !== undefined
                        ? formatCurrency(order.totalAmount)
                        : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </div>
                </div>
                <Badge tone={meta.tone}>{meta.label}</Badge>
              </div>
            );
          })}
        </div>
      )}

      {bundle.inventory && bundle.inventory.length > 0 && (
        <div className="mt-2.5 rounded-md border border-[var(--line)] bg-[var(--bg)] divide-y divide-[var(--line)] overflow-hidden text-xs">
          {bundle.inventory.map((item) => {
            const tone: BadgeTone =
              item.stockStatus === "OUT"
                ? "bad"
                : item.stockStatus === "LOW"
                  ? "warn"
                  : "ok";
            const label =
              item.available <= 0
                ? "Hết (0)"
                : `Còn ${formatNumber(item.available)}`;
            return (
              <div
                key={item.id}
                className="p-2.5 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="font-medium text-[var(--fg)] truncate">
                    {item.productName}
                  </div>
                  <div className="text-[11px] text-[var(--muted)] font-mono tabular-nums">
                    {item.skuCode}
                  </div>
                </div>
                <Badge tone={tone} className="font-mono tabular-nums shrink-0">
                  {label}
                </Badge>
              </div>
            );
          })}
        </div>
      )}

      {bundle.kpis && (
        <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs">
          {bundle.kpis.revenueTotal !== undefined && (
            <div className="rounded-md border border-[var(--line)] bg-[var(--bg)] p-2.5">
              <div className="text-[11px] text-[var(--muted)]">Doanh thu</div>
              <div className="text-[13px] font-bold font-mono tabular-nums text-[var(--fg)] mt-0.5">
                {formatCurrency(bundle.kpis.revenueTotal)}
              </div>
            </div>
          )}
          {bundle.kpis.ordersTotal !== undefined && (
            <div className="rounded-md border border-[var(--line)] bg-[var(--bg)] p-2.5">
              <div className="text-[11px] text-[var(--muted)]">Tổng đơn</div>
              <div className="text-[13px] font-bold font-mono tabular-nums text-[var(--fg)] mt-0.5">
                {formatNumber(bundle.kpis.ordersTotal)} đơn
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
