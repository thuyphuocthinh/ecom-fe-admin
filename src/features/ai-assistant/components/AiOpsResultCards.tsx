import { Badge, type BadgeTone } from "@/components/ui";
import { formatCurrency, formatNumber } from "@/utils/format";
import type { OpsResultBundle } from "../types/ai-chat.types";

const ORDER_STATUS_TONES: Record<string, { label: string; tone: BadgeTone }> = {
  PENDING: { label: "Chờ xử lý", tone: "neutral" },
  PAYMENT_PROCESSING: { label: "Chờ thanh toán", tone: "info" },
  CONFIRMED: { label: "Chờ giao", tone: "warn" },
  SHIPPING: { label: "Đang giao", tone: "info" },
  DELIVERED: { label: "Đã giao", tone: "ok" },
  CANCELLED: { label: "Đã hủy", tone: "bad" },
  EXPIRED: { label: "Hết hạn", tone: "neutral" },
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

      {bundle.stockRisks && bundle.stockRisks.length > 0 && (
        <div className="mt-2.5 rounded-md border border-[var(--line)] bg-[var(--bg)] divide-y divide-[var(--line)] overflow-hidden text-xs">
          {bundle.stockRisks.map((risk) => {
            const isShort = risk.available < risk.pendingQty;
            return (
              <div
                key={risk.skuId}
                className="p-2.5 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="font-medium text-[var(--fg)] truncate">
                    {risk.productName}
                  </div>
                  <div className="text-[11px] text-[var(--muted)] font-mono tabular-nums truncate">
                    {risk.skuCode} · {formatNumber(risk.affectedOrderCount)} đơn
                    chờ
                  </div>
                </div>
                <Badge
                  tone={isShort ? "bad" : "warn"}
                  className="font-mono tabular-nums shrink-0"
                >
                  Cần {formatNumber(risk.pendingQty)} / Còn{" "}
                  {formatNumber(risk.available)}
                </Badge>
              </div>
            );
          })}
        </div>
      )}

      {bundle.salesSummary && (
        <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-md border border-[var(--line)] bg-[var(--bg)] p-2.5">
            <div className="text-[11px] text-[var(--muted)]">Doanh thu gộp</div>
            <div className="text-[13px] font-bold font-mono tabular-nums text-[var(--fg)] mt-0.5">
              {formatCurrency(bundle.salesSummary.grossRevenue)}
            </div>
          </div>
          <div className="rounded-md border border-[var(--line)] bg-[var(--bg)] p-2.5">
            <div className="text-[11px] text-[var(--muted)]">
              Tổng đơn
              {bundle.salesSummary.cancelRatePercent !== undefined
                ? ` · Hủy ${bundle.salesSummary.cancelRatePercent}%`
                : ""}
            </div>
            <div className="text-[13px] font-bold font-mono tabular-nums text-[var(--fg)] mt-0.5">
              {formatNumber(bundle.salesSummary.totalOrders)} đơn
            </div>
          </div>
          {bundle.salesSummary.averageOrderValue !== undefined && (
            <div className="col-span-2 rounded-md border border-[var(--line)] bg-[var(--bg)] px-2.5 py-2 flex items-center justify-between">
              <span className="text-[11px] text-[var(--muted)]">
                Giá trị đơn trung bình (AOV)
              </span>
              <span className="font-bold font-mono tabular-nums text-[var(--fg)]">
                {formatCurrency(bundle.salesSummary.averageOrderValue)}
              </span>
            </div>
          )}
        </div>
      )}

      {bundle.topProducts && bundle.topProducts.length > 0 && (
        <div className="mt-2.5 rounded-md border border-[var(--line)] bg-[var(--bg)] divide-y divide-[var(--line)] overflow-hidden text-xs">
          {bundle.topProducts.map((product) => (
            <div
              key={product.id}
              className="p-2.5 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="font-medium text-[var(--fg)] truncate">
                  {product.name}
                </div>
                <div className="text-[11px] text-[var(--muted)] truncate">
                  {[
                    product.category,
                    `Đã bán ${formatNumber(product.soldCount)}`,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </div>
              </div>
              <span className="font-semibold font-mono tabular-nums text-[var(--fg)] shrink-0">
                {formatCurrency(product.revenue)}
              </span>
            </div>
          ))}
        </div>
      )}

      {bundle.orderCounts && bundle.orderCounts.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5 text-xs">
          {bundle.orderCounts.map((item) => {
            const meta = ORDER_STATUS_TONES[item.status] ?? {
              label: item.status,
              tone: "neutral" as BadgeTone,
            };
            return (
              <Badge
                key={item.status}
                tone={meta.tone}
                className="font-mono tabular-nums"
              >
                {meta.label}: {formatNumber(item.count)}
              </Badge>
            );
          })}
        </div>
      )}
    </div>
  );
}
