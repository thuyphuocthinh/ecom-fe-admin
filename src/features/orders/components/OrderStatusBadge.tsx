import { Badge, type BadgeTone } from "@/components/ui";
import type { OrderStatus } from "../types/order.types";

export interface OrderStatusConfig {
  tone: BadgeTone;
  label: string;
}

export const ORDER_STATUS_CONFIG: Record<OrderStatus, OrderStatusConfig> = {
  PENDING: {
    tone: "neutral",
    label: "Chờ xử lý",
  },
  PAYMENT_PROCESSING: {
    tone: "info",
    label: "Đang thanh toán",
  },
  CONFIRMED: {
    tone: "warn",
    label: "Chờ giao",
  },
  SHIPPING: {
    tone: "info",
    label: "Đang giao",
  },
  DELIVERED: {
    tone: "ok",
    label: "Đã giao",
  },
  CANCELLED: {
    tone: "bad",
    label: "Đã hủy",
  },
  EXPIRED: {
    tone: "neutral",
    label: "Hết hạn",
  },
};

export interface OrderStatusBadgeProps {
  status: OrderStatus;
  className?: string;
}

export function OrderStatusBadge({ status, className }: OrderStatusBadgeProps) {
  const config = ORDER_STATUS_CONFIG[status] ?? {
    tone: "neutral" as BadgeTone,
    label: status,
  };

  return (
    <Badge tone={config.tone} className={className}>
      {config.label}
    </Badge>
  );
}
