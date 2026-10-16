export type DiscountType = "PERCENTAGE" | "FIXED_AMOUNT" | "FREE_SHIPPING";

export type VoucherStatus = "ACTIVE" | "UPCOMING" | "EXPIRED" | "DISABLED";

export type VoucherScope = "ALL" | "CATEGORY" | "PRODUCT";

export interface Voucher {
  id: string;
  code: string;
  name: string;
  description?: string;
  discountType: DiscountType;
  discountValue: number;
  maxDiscountAmount?: number;
  minOrderValue: number;
  usageLimit: number;
  usagePerUser: number;
  usedCount: number;
  startDate: string;
  endDate: string;
  status: VoucherStatus;
  scope: VoucherScope;
  categoryIds?: string[];
  productIds?: string[];
  createdAt: string;
}

export interface VoucherFilterParams {
  status?: string;
  discountType?: string;
  scope?: string;
  query?: string;
}

export interface VoucherKpiSummary {
  activeCount: number;
  totalUsedCount: number;
  totalRevenueDriven: number;
  totalDiscountAmount: number;
}

export const DISCOUNT_TYPE_LABELS: Record<DiscountType, string> = {
  PERCENTAGE: "Giảm theo phần trăm (%)",
  FIXED_AMOUNT: "Giảm số tiền cố định (₫)",
  FREE_SHIPPING: "Miễn phí vận chuyển",
};

export const VOUCHER_STATUS_LABELS: Record<VoucherStatus, string> = {
  ACTIVE: "Đang diễn ra",
  UPCOMING: "Sắp diễn ra",
  EXPIRED: "Đã hết hạn",
  DISABLED: "Tạm ngưng",
};

export const VOUCHER_SCOPE_LABELS: Record<VoucherScope, string> = {
  ALL: "Toàn bộ cửa hàng",
  CATEGORY: "Theo danh mục chỉ định",
  PRODUCT: "Theo sản phẩm chỉ định",
};
