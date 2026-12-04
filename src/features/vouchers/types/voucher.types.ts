/** What a voucher takes off: a percentage of the goods, or a fixed amount. The backend has no other kind. */
export type DiscountType = "PERCENTAGE" | "FIXED_AMOUNT";

export type VoucherStatus = "ACTIVE" | "UPCOMING" | "EXPIRED" | "DISABLED";

export interface Voucher {
  id: string;
  code: string;
  name: string;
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
  createdAt: string;
}

export interface VoucherFilterParams {
  page?: number;
  limit?: number;
  status?: string;
  discountType?: string;
  query?: string;
}

export interface VoucherKpiSummary {
  activeCount: number;
  totalUsedCount: number;
  totalRevenueDriven: number;
  totalDiscountAmount: number;
}

export interface NotifyVoucherResponse {
  voucherId: string;
  code: string;
  queued: boolean;
}

export const DISCOUNT_TYPE_LABELS: Record<DiscountType, string> = {
  PERCENTAGE: "Giảm theo phần trăm (%)",
  FIXED_AMOUNT: "Giảm số tiền cố định (₫)",
};

export const VOUCHER_STATUS_LABELS: Record<VoucherStatus, string> = {
  ACTIVE: "Đang diễn ra",
  UPCOMING: "Sắp diễn ra",
  EXPIRED: "Đã hết hạn",
  DISABLED: "Tạm ngưng",
};

