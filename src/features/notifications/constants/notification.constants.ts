import type { IconName } from "@/components/common/Icon";
import { formatCurrency } from "@/utils/format";
import type {
  AdminNotificationFilterTab,
  AdminNotificationItem,
  NotificationCategory,
} from "../types/notification.types";

export interface AdminNotificationCopy {
  title: string;
  body: string;
}

export type AdminNotificationCopyInput = Pick<
  AdminNotificationItem,
  "type" | "targetId" | "title" | "body" | "payload"
>;

export type AdminNotificationRouteInput = Pick<
  AdminNotificationItem,
  "targetType" | "targetId" | "payload"
>;

const str = (payload: Record<string, unknown>, key: string) => {
  const val = payload[key];
  return typeof val === "string" && val.trim() ? val.trim() : undefined;
};

const num = (payload: Record<string, unknown>, key: string) => {
  const val = payload[key];
  return typeof val === "number" && Number.isFinite(val) ? val : undefined;
};

const money = (payload: Record<string, unknown>, key: string) => {
  const val = num(payload, key);
  return val !== undefined ? formatCurrency(val) : "";
};

const shortOrder = (id: string) =>
  id.replace(/-/g, "").slice(0, 8).toUpperCase() || id;

function isMatchingUrlSearch(
  currentUrl: string,
  expectedPath: string,
  paramKey: string,
  expectedValue: string,
): boolean {
  const [pathname, search = ""] = currentUrl.split("?");
  if (pathname !== expectedPath) return false;
  return new URLSearchParams(search).get(paramKey) === expectedValue;
}

export const ADMIN_NOTIFICATION_COPY_MAPPERS: Record<
  string,
  (item: AdminNotificationCopyInput) => AdminNotificationCopy | null
> = {
  ORDER_CREATED: (n) => {
    const total = money(n.payload, "total");
    const method = str(n.payload, "paymentMethod");
    const meta = [total, method].filter(Boolean).join(", ");
    return {
      title: "Đơn hàng mới cần xử lý",
      body: `Khách vừa đặt đơn #${shortOrder(n.targetId)}${meta ? ` (${meta})` : ""}.`,
    };
  },
  ORDER_CANCELLED: (n) => ({
    title: "Đơn hàng vừa bị hủy",
    body: `Đơn #${shortOrder(n.targetId)} đã chuyển sang trạng thái Đã hủy.`,
  }),
  PAYMENT_SUCCEEDED: (n) => {
    const amount = money(n.payload, "amount");
    return {
      title: "Đơn hàng đã thanh toán",
      body: `Đơn #${shortOrder(n.targetId)} vừa thanh toán${amount ? ` ${amount}` : ""}.`,
    };
  },
  PAYMENT_REFUNDED: (n) => {
    const amount = money(n.payload, "amount");
    return {
      title: "Đã hoàn tiền đơn hàng",
      body: `Hoàn${amount ? ` ${amount}` : ""} cho đơn #${shortOrder(n.targetId)} thành công.`,
    };
  },
  SUPPORT_TICKET_CREATED: (n) => {
    const code = str(n.payload, "ticketCode");
    if (!code) return null;
    return {
      title: `Phiếu hỗ trợ mới #${code}`,
      body: str(n.payload, "subject") ?? n.body,
    };
  },
  SUPPORT_CUSTOMER_REPLIED: (n) => {
    const code = str(n.payload, "ticketCode");
    if (!code) return null;
    const sender = str(n.payload, "senderName") ?? "Khách hàng";
    const preview = str(n.payload, "preview");
    return {
      title: `Khách phản hồi #${code}`,
      body: preview ? `${sender}: "${preview}"` : n.body,
    };
  },
  SUPPORT_TICKET_ASSIGNED: (n) => {
    const code = str(n.payload, "ticketCode");
    if (!code) return null;
    return {
      title: `Bạn được phân công phiếu #${code}`,
      body: str(n.payload, "subject") ?? n.body,
    };
  },
};

export const ADMIN_NOTIFICATION_ROUTE_MAPPERS: Record<
  string,
  (item: AdminNotificationRouteInput) => string
> = {
  ORDER: ({ targetId }) =>
    targetId?.trim()
      ? `/orders?orderId=${encodeURIComponent(targetId.trim())}`
      : "/orders",

  SUPPORT_TICKET: ({ targetId }) =>
    targetId?.trim()
      ? `/support?ticketId=${encodeURIComponent(targetId.trim())}`
      : "/support",

  VOUCHER: ({ targetId, payload }) => {
    const params = new URLSearchParams();
    if (targetId?.trim()) params.set("voucherId", targetId.trim());
    const code = str(payload ?? {}, "voucherCode");
    if (code) params.set("q", code);
    const qs = params.toString();
    return qs ? `/vouchers?${qs}` : "/vouchers";
  },
};

export const ADMIN_TARGET_VIEW_MATCHERS: Record<
  string,
  (currentUrl: string, notification: AdminNotificationItem) => boolean
> = {
  ORDER: (url, n) => isMatchingUrlSearch(url, "/orders", "orderId", n.targetId),
  SUPPORT_TICKET: (url, n) =>
    isMatchingUrlSearch(url, "/support", "ticketId", n.targetId),
  VOUCHER: (url, n) =>
    isMatchingUrlSearch(url, "/vouchers", "voucherId", n.targetId),
};

export const ADMIN_NOTIFICATION_FILTER_TABS: Array<{
  key: AdminNotificationFilterTab;
  label: string;
}> = [
  { key: "ALL", label: "Tất cả" },
  { key: "ORDER", label: "Đơn hàng" },
  { key: "SUPPORT", label: "Hỗ trợ" },
];

export const ADMIN_NOTIFICATION_CATEGORY_VISUALS: Record<
  NotificationCategory | string,
  { icon: IconName; badgeClass: string }
> = {
  ORDER: {
    icon: "orders",
    badgeClass: "bg-[var(--accent-soft)] text-[var(--accent-text)]",
  },
  SUPPORT: {
    icon: "headphones",
    badgeClass: "bg-[var(--ok-bg)] text-[var(--ok)]",
  },
  VOUCHER: {
    icon: "tag",
    badgeClass: "bg-[var(--warn-bg)] text-[var(--warn)]",
  },
};

export const DEFAULT_ADMIN_NOTIFICATION_VISUAL = {
  icon: "bell" as IconName,
  badgeClass: "bg-[var(--subtle)] text-[var(--muted)]",
};
