import { PERMISSIONS, type PermissionCode } from "@/constants/permissions";

export type OpsSingleDomain = "orders" | "inventory" | "analytics";
export type OpsDomain = "all" | OpsSingleDomain;

export interface OpsStarterOption {
  label: string;
  description: string;
}

export interface OpsDomainConfig {
  key: OpsDomain;
  label: string;
  permission?: PermissionCode;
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
  DATA_APPROVAL: "data-approval",
  TOOL_INPUT_AVAILABLE: "tool-input-available",
  TOOL_OUTPUT_AVAILABLE: "tool-output-available",
  ERROR: "error",
} as const;

export const AI_UPSTREAM_ERROR_PREFIX = "⚠️ Lỗi";

export const AI_TOOL_NAMES = {
  LIST_ORDERS: "admin_list_orders",
  ORDER_DETAIL: "admin_get_order",
  ORDER_COUNTS: "admin_order_counts",
  ADMIN_CANCEL_ORDER: "admin_cancel_order",
  LIST_INVENTORY: "list_inventory",
  INVENTORY_STATS: "get_inventory_stats",
  DASHBOARD_KPIS: "get_dashboard_kpis",
  REVENUE_CHART: "get_revenue_chart",
  TOP_PRODUCTS: "get_top_products",
  PENDING_STOCK_RISK: "admin_pending_orders_stock_risk",
  SALES_SUMMARY_BY_RANGE: "admin_sales_summary_by_range",
  SEARCH_HELP_DOCS: "search_help_docs",
} as const;

export const AI_APPROVAL_TOOL_TITLES: Readonly<Record<string, string>> = {
  [AI_TOOL_NAMES.ADMIN_CANCEL_ORDER]: "Xác nhận hủy đơn hàng (Admin)",
};

export const AI_TOOL_LABELS: Readonly<Record<string, string>> = {
  [AI_TOOL_NAMES.LIST_ORDERS]: "Đang tra cứu danh sách đơn hàng...",
  [AI_TOOL_NAMES.ORDER_DETAIL]: "Đang xem chi tiết đơn hàng...",
  [AI_TOOL_NAMES.ORDER_COUNTS]: "Đang thống kê đơn theo trạng thái...",
  [AI_TOOL_NAMES.ADMIN_CANCEL_ORDER]: "Đang xử lý yêu cầu hủy đơn hàng...",
  [AI_TOOL_NAMES.LIST_INVENTORY]: "Đang kiểm tra mức tồn kho SKU...",
  [AI_TOOL_NAMES.INVENTORY_STATS]: "Đang tổng hợp chỉ số kho hàng...",
  [AI_TOOL_NAMES.DASHBOARD_KPIS]: "Đang tính KPI doanh thu & đơn hàng...",
  [AI_TOOL_NAMES.REVENUE_CHART]: "Đang tổng hợp biểu đồ doanh thu...",
  [AI_TOOL_NAMES.TOP_PRODUCTS]: "Đang xếp hạng sản phẩm bán chạy...",
  [AI_TOOL_NAMES.PENDING_STOCK_RISK]: "Đang đối chiếu đơn chờ với tồn kho...",
  [AI_TOOL_NAMES.SALES_SUMMARY_BY_RANGE]:
    "Đang tổng hợp doanh thu theo khoảng ngày...",
  [AI_TOOL_NAMES.SEARCH_HELP_DOCS]: "Đang tra cứu quy trình vận hành (SOP)...",
};

export const AI_COPY = {
  RECONNECTING_BANNER: "Đang khôi phục phiên trò chuyện...",
  DEFAULT_ERROR: "Hệ thống đang bận, hãy thử lại sau.",
  STREAM_FALLBACK_ERROR: "Không thể hoàn tất phản hồi lúc này.",
  NO_PERMISSION_DOMAIN: "Tài khoản hiện tại chưa được cấp quyền phân hệ này.",
} as const;

export const AI_COMPOSER_LIMITS = {
  MIN_HEIGHT_PX: 40,
  MAX_HEIGHT_PX: 120,
  MAX_PROMPT_LENGTH: 4000,
  COUNTER_WARN_THRESHOLD: 3500,
} as const;

export const AI_RECONNECT_PATH = "/admin/ai/stream" as const;
export const AI_ADMIN_STOP_PATH = "/admin/ai/stop" as const;
export const AI_ADMIN_HISTORY_PATH = "/admin/ai/history" as const;
export const AI_ADMIN_SESSIONS_PATH = "/admin/ai/sessions" as const;
export const AI_ADMIN_SESSION_BY_ID_PATH =
  "/admin/ai/sessions/{sessionId}" as const;
export const AI_ADMIN_APPROVE_PATH = "/admin/ai/approve" as const;
export const AI_ADMIN_UPLOAD_IMAGE_PATH = "/admin/ai/images" as const;
export const AI_ADMIN_SESSION_STORAGE_PREFIX =
  "ecom.admin.ai.session:" as const;
export const AI_HISTORY_LIMIT = 40;
export const AI_SESSIONS_PAGE_SIZE = 20;

const BACKEND_DOMAIN_TO_OPS_DOMAIN: Readonly<Record<string, OpsDomain>> = {
  "ops-all": "all",
  "ops-orders": "orders",
  "ops-inventory": "inventory",
  "ops-analytics": "analytics",
};

export function mapBackendDomainToOpsDomain(
  domain: string | null | undefined,
): OpsDomain | null {
  if (!domain) return null;
  return BACKEND_DOMAIN_TO_OPS_DOMAIN[domain] ?? null;
}

export const AI_IMAGE_LIMITS = {
  MAX_ATTACHMENTS: 3,
  MAX_BYTES: 5 * 1024 * 1024,
  ACCEPT: "image/jpeg,image/png,image/webp",
} as const;

export const OPS_ALL_DOMAIN_CONFIG: OpsDomainConfig = {
  key: "all",
  label: "Tổng hợp",
  chatPath: "/admin/ai/all/chat",
  subtitle: "Đối chiếu liên domain Đơn hàng, Kho hàng & Thống kê",
  greeting:
    "Chào quản trị viên! Mình có thể tra cứu chéo Đơn hàng, Tồn kho và Thống kê trong cùng một lượt. Bạn cần kiểm tra gì?",
  starters: [
    {
      label: "Đơn chờ nào đang có rủi ro thiếu tồn kho?",
      description: "Đối chiếu nhanh các đơn PENDING/CONFIRMED với tồn kho khả dụng",
    },
    {
      label: "Tóm tắt doanh thu và tỉ lệ hủy đơn 7 ngày qua",
      description: "Tổng hợp doanh thu gộp, AOV và tỉ lệ hủy theo kỳ",
    },
    {
      label: "Top sản phẩm bán chạy hiện tại có SKU nào sắp hết hàng?",
      description: "Kết hợp dữ liệu bán chạy và cảnh báo tồn kho thấp",
    },
  ],
};

export const OPS_SINGLE_DOMAIN_CONFIGS: readonly (OpsDomainConfig & {
  key: OpsSingleDomain;
  permission: PermissionCode;
})[] = [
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

export const OPS_DOMAIN_CONFIGS: readonly OpsDomainConfig[] = [
  OPS_ALL_DOMAIN_CONFIG,
  ...OPS_SINGLE_DOMAIN_CONFIGS,
];

export const OPS_DOMAIN_MAP: Record<OpsDomain, OpsDomainConfig> = {
  all: OPS_ALL_DOMAIN_CONFIG,
  orders: OPS_SINGLE_DOMAIN_CONFIGS[0],
  inventory: OPS_SINGLE_DOMAIN_CONFIGS[1],
  analytics: OPS_SINGLE_DOMAIN_CONFIGS[2],
};
