import { api } from "@/libs/api";
import type {
  Voucher,
  VoucherFilterParams,
  VoucherKpiSummary,
} from "../types/voucher.types";
import type { VoucherFormValues } from "../schemas/voucher.schema";

/**
 * Pure Voucher API Service (ADR-0002):
 * Strictly encapsulates HTTP requests to backend admin voucher endpoints.
 * Zero mock fallback data, zero localStorage.
 */
export const voucherService = {
  /**
   * Retrieves list of vouchers with optional filters (status, type, search keyword).
   */
  async getVouchers(filters: VoucherFilterParams = {}): Promise<Voucher[]> {
    const res = await api.get("/admin/vouchers", {
      query: {
        status: filters.status || undefined,
        type: filters.discountType || undefined,
        q: filters.query || undefined,
      },
    });
    return res.data || [];
  },

  /**
   * Retrieves single voucher by its unique ID.
   */
  async getVoucherById(id: string): Promise<Voucher> {
    const res = await api.get("/admin/vouchers/{id}", {
      params: { id },
    });
    return res.data;
  },

  /**
   * Retrieves summary KPI metrics across all vouchers.
   */
  async getVoucherKpis(): Promise<VoucherKpiSummary> {
    const res = await api.get("/admin/vouchers/kpis");
    return res.data;
  },

  /**
   * Alias for getVoucherKpis.
   */
  async getKpiSummary(): Promise<VoucherKpiSummary> {
    return this.getVoucherKpis();
  },

  /**
   * Creates a new voucher campaign.
   */
  async createVoucher(data: VoucherFormValues): Promise<Voucher> {
    const res = await api.post("/admin/vouchers", {
      body: {
        code: data.code.trim().toUpperCase(),
        name: data.name.trim(),
        type: data.discountType === "PERCENTAGE" ? "PERCENTAGE" : "FIXED_AMOUNT",
        value: data.discountValue,
        maxDiscount: data.maxDiscountAmount || undefined,
        minOrderValue: data.minOrderValue,
        totalLimit: data.usageLimit,
        perUserLimit: data.usagePerUser,
        startsAt: new Date(data.startDate).toISOString(),
        endsAt: new Date(data.endDate).toISOString(),
        active: true,
      },
    });
    return res.data;
  },

  /**
   * Updates an existing voucher campaign.
   */
  async updateVoucher(
    id: string,
    data: Partial<VoucherFormValues>,
  ): Promise<Voucher> {
    const body: {
      name?: string;
      type?: "PERCENTAGE" | "FIXED_AMOUNT";
      value?: number;
      maxDiscount?: number;
      minOrderValue?: number;
      totalLimit?: number;
      perUserLimit?: number;
      startsAt?: string;
      endsAt?: string;
    } = {};

    if (data.name !== undefined) body.name = data.name.trim();
    if (data.discountType !== undefined) {
      body.type = data.discountType === "PERCENTAGE" ? "PERCENTAGE" : "FIXED_AMOUNT";
    }
    if (data.discountValue !== undefined) body.value = data.discountValue;
    if (data.maxDiscountAmount !== undefined) body.maxDiscount = data.maxDiscountAmount;
    if (data.minOrderValue !== undefined) body.minOrderValue = data.minOrderValue;
    if (data.usageLimit !== undefined) body.totalLimit = data.usageLimit;
    if (data.usagePerUser !== undefined) body.perUserLimit = data.usagePerUser;
    if (data.startDate !== undefined) body.startsAt = new Date(data.startDate).toISOString();
    if (data.endDate !== undefined) body.endsAt = new Date(data.endDate).toISOString();

    const res = await api.patch("/admin/vouchers/{id}", {
      params: { id },
      body,
    });
    return res.data;
  },

  /**
   * Toggles active / disabled status of a voucher.
   */
  async toggleVoucherStatus(id: string, active?: boolean): Promise<Voucher> {
    let nextActive = active;
    if (nextActive === undefined) {
      const current = await this.getVoucherById(id);
      nextActive = current.status === "DISABLED";
    }

    const res = await api.patch("/admin/vouchers/{id}/status", {
      params: { id },
      body: { active: nextActive },
    });
    return res.data;
  },

  /**
   * Deletes a voucher if it has never been used in any customer orders.
   */
  async deleteVoucher(id: string): Promise<void> {
    await api.delete("/admin/vouchers/{id}", {
      params: { id },
    });
  },
};
