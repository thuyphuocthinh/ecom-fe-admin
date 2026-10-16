import { Link } from "react-router";
import type { Order, OrderStatus } from "@/types";
import { formatCurrency, formatDate } from "@/utils/format";

export interface RecentOrdersCardProps {
  orders: Order[];
}

function getStatusBadge(status: OrderStatus) {
  switch (status) {
    case "CONFIRMED":
      return <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-[var(--warn-bg)] text-[var(--warn)]">CONFIRMED</span>;
    case "SHIPPING":
      return <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-[var(--info-bg)] text-[var(--info)]">SHIPPING</span>;
    case "DELIVERED":
      return <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-[var(--ok-bg)] text-[var(--ok)]">DELIVERED</span>;
    case "CANCELLED":
      return <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-[var(--bad-bg)] text-[var(--bad)]">CANCELLED</span>;
    default:
      return <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-[var(--subtle)] text-[var(--muted)]">{status}</span>;
  }
}

export function RecentOrdersCard({ orders }: RecentOrdersCardProps) {
  return (
    <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--fg)] p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-[var(--fg)]">Đơn hàng mới nhất</h2>
          <p className="text-xs text-[var(--muted)]">Các giao dịch phát sinh gần đây</p>
        </div>
        <Link
          to="/orders"
          className="text-xs font-medium text-[var(--accent-text)] hover:underline"
        >
          Xem tất cả đơn &rarr;
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs min-w-[500px]">
          <thead>
            <tr className="border-b border-[var(--line)] text-[var(--muted)]">
              <th className="py-2 px-2 font-medium">Mã đơn</th>
              <th className="py-2 px-2 font-medium">Khách hàng</th>
              <th className="py-2 px-2 font-medium">Ngày đặt</th>
              <th className="py-2 px-2 font-medium">Trạng thái</th>
              <th className="py-2 px-2 font-medium text-right">Tổng tiền</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line)]">
            {orders.map((ord) => (
              <tr key={ord.id} className="hover:bg-[var(--subtle)] transition-colors">
                <td className="py-2.5 px-2 font-mono font-semibold text-[var(--accent-text)]">
                  <Link to="/orders" className="hover:underline">
                    {ord.shortCode}
                  </Link>
                </td>
                <td className="py-2.5 px-2">
                  <div className="font-medium text-[var(--fg)]">{ord.customerName}</div>
                  <div className="text-[10px] text-[var(--muted)]">{ord.customerPhone}</div>
                </td>
                <td className="py-2.5 px-2 text-[var(--muted)]">{formatDate(ord.createdAt)}</td>
                <td className="py-2.5 px-2">{getStatusBadge(ord.status)}</td>
                <td className="py-2.5 px-2 font-semibold text-right tabular-nums text-[var(--fg)]">
                  {formatCurrency(ord.totalAmount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
