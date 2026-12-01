import { PERMISSIONS, type PermissionCode } from "@/constants/permissions";

export type OpsDomain = "orders" | "inventory" | "analytics";

export interface OpsStarterOption {
  label: string;
  description: string;
}

export interface OpsDomainConfig {
  key: OpsDomain;
  label: string;
  permission: PermissionCode;
  chatPath: string;
  subtitle: string;
  greeting: string;
  starters: readonly OpsStarterOption[];
}

export const AI_SESSION_HEADER = "x-playground-session" as const;

export const AI_STREAM_EVENTS = {
  START: "start",
  TEXT_DELTA: "text-delta",
  DATA_REPLY: "data-reply",
  TOOL_OUTPUT_AVAILABLE: "tool-output-available",
  ERROR: "error",
} as const;

export const AI_UPSTREAM_ERROR_PREFIX = "⚠️ Lỗi";

export const AI_TOOL_NAMES = {
  LIST_ORDERS: "admin_list_orders",
  ORDER_DETAIL: "admin_get_order",
  ORDER_COUNTS: "admin_order_counts",
  LIST_INVENTORY: "list_inventory",
  INVENTORY_STATS: "get_inventory_stats",
  DASHBOARD_KPIS: "get_dashboard_kpis",
  TOP_PRODUCTS: "get_top_products",
} as const;

export const AI_COPY = {
  RECONNECTING_BANNER: "Đang khôi phục phiên trò chuyện...",
  DEFAULT_ERROR: "Hệ thống đang bận, hãy thử lại sau.",
  STREAM_FALLBACK_ERROR: "Không thể hoàn tất phản hồi lúc này.",
  NO_PERMISSION_DOMAIN: "Tài khoản hiện tại chưa được cấp quyền phân hệ này.",
} as const;

export const AI_COMPOSER_LIMITS = {
  MIN_HEIGHT_PX: 40,
  MAX_HEIGHT_PX: 120,
} as const;

export const AI_RECONNECT_PATH = "/ai/stream" as const;
export const AI_ADMIN_STOP_PATH = "/admin/ai/stop" as const;

export const OPS_DOMAIN_CONFIGS: readonly OpsDomainConfig[] = [
  {
    key: "orders",
    label: "Đơn hàng",
    permission: PERMISSIONS.orders.read,
    chatPath: "/admin/ai/orders/chat",
    subtitle: "Tra cứu đơn hàng, SLA chờ xử lý & trạng thái giao",
    greeting:
      "Chào quản trị viên! Mình đang kết nối dữ liệu đơn hàng. Bạn muốn kiểm tra mục nào?",
    starters: [
      {
        label: "Đơn hàng nào đang chờ giao?",
        description: "Lọc các đơn CONFIRMED cần bàn giao vận chuyển",
      },
      {
        label: "Thống kê số lượng đơn theo trạng thái",
        description: "Tổng hợp PENDING, CONFIRMED, SHIPPING, DELIVERED",
      },
      {
        label: "Kiểm tra các đơn thanh toán COD gần nhất",
        description: "Xem nhanh danh sách đơn COD cần đối soát",
      },
    ],
  },
  {
    key: "inventory",
    label: "Kho hàng",
    permission: PERMISSIONS.inventory.read,
    chatPath: "/admin/ai/inventory/chat",
    subtitle: "Theo dõi tồn kho, cảnh báo SKU sắp hết & hết hàng",
    greeting:
      "Chào bạn! Mình sẵn sàng kiểm tra tồn kho và cảnh báo SKU. Bạn cần xem thông tin gì?",
    starters: [
      {
        label: "Các SKU nào đang sắp hết hoặc hết hàng?",
        description: "Liệt kê danh sách tồn kho mức LOW & OUT",
      },
      {
        label: "Tổng quan chỉ số tồn kho hôm nay",
        description: "Tổng số SKU, tổng sản phẩm khả dụng & cảnh báo",
      },
      {
        label: "Tìm nhanh tồn kho sản phẩm đang bán",
        description: "Kiểm tra số lượng khả dụng từng biến thể SKU",
      },
    ],
  },
  {
    key: "analytics",
    label: "Thống kê",
    permission: PERMISSIONS.dashboard.read,
    chatPath: "/admin/ai/analytics/chat",
    subtitle: "Phân tích doanh thu, KPI & top sản phẩm bán chạy",
    greeting:
      "Chào quản trị viên! Mình có thể tổng hợp nhanh doanh thu và sản phẩm bán chạy cho bạn.",
    starters: [
      {
        label: "Tóm tắt KPI doanh thu 7 ngày qua",
        description: "Doanh thu, tổng đơn & tỉ lệ chuyển đổi so với kỳ trước",
      },
      {
        label: "Top 5 sản phẩm bán chạy nhất",
        description: "Xếp hạng theo doanh thu và số lượng bán ra",
      },
      {
        label: "So sánh doanh thu 14 ngày gần nhất",
        description: "Nhận xét xu hướng tăng trưởng theo từng ngày",
      },
    ],
  },
] as const;

export const OPS_DOMAIN_MAP: Record<OpsDomain, OpsDomainConfig> = {
  orders: OPS_DOMAIN_CONFIGS[0],
  inventory: OPS_DOMAIN_CONFIGS[1],
  analytics: OPS_DOMAIN_CONFIGS[2],
};
