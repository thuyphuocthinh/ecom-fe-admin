import type { BadgeTone } from "@/components/ui/Badge";
import type { StatusTabItem } from "@/components/ui/StatusTabs";
import type {
  SupportTicketCategory,
  SupportTicketPriority,
  SupportTicketStatus,
} from "../types/support.types";

export const SUPPORT_STATUS_LABELS: Record<SupportTicketStatus, string> = {
  OPEN: "Chờ tiếp nhận",
  IN_PROGRESS: "Đang xử lý",
  WAITING_CUSTOMER: "Chờ khách phản hồi",
  RESOLVED: "Đã giải quyết",
  CLOSED: "Đã đóng",
};

export const SUPPORT_STATUS_TONES: Record<SupportTicketStatus, BadgeTone> = {
  OPEN: "warn",
  IN_PROGRESS: "info",
  WAITING_CUSTOMER: "neutral",
  RESOLVED: "ok",
  CLOSED: "neutral",
};

export const SUPPORT_CATEGORY_LABELS: Record<SupportTicketCategory, string> = {
  ORDER_ISSUE: "Đơn hàng / Giao vận",
  RETURN_REFUND: "Đổi trả / Hoàn tiền",
  PAYMENT: "Thanh toán",
  PRODUCT_INQUIRY: "Sản phẩm",
  OTHER: "Khác",
};

export const SUPPORT_PRIORITY_LABELS: Record<SupportTicketPriority, string> = {
  NORMAL: "Bình thường",
  HIGH: "Cao",
  URGENT: "Khẩn cấp",
};

export const SUPPORT_PRIORITY_TONES: Record<SupportTicketPriority, BadgeTone> = {
  NORMAL: "neutral",
  HIGH: "warn",
  URGENT: "bad",
};

export const SUPPORT_STATUS_TABS: readonly StatusTabItem<
  SupportTicketStatus | ""
>[] = [
  { key: "", label: "Tất cả" },
  { key: "OPEN", label: SUPPORT_STATUS_LABELS.OPEN },
  { key: "IN_PROGRESS", label: SUPPORT_STATUS_LABELS.IN_PROGRESS },
  { key: "WAITING_CUSTOMER", label: SUPPORT_STATUS_LABELS.WAITING_CUSTOMER },
  { key: "RESOLVED", label: SUPPORT_STATUS_LABELS.RESOLVED },
  { key: "CLOSED", label: SUPPORT_STATUS_LABELS.CLOSED },
];
