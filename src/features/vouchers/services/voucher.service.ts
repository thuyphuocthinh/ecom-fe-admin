import {
  api,
  createIdempotencyKey,
  toPagedList,
  type PagedList,
} from "@/libs/api";
import type {
  NotifyVoucherResponse,
  Voucher,
  VoucherFilterParams,
  VoucherKpiSummary,
} from "../types/voucher.types";
import type { VoucherFormValues } from "../schemas/voucher.schema";
import { dayToIso } from "../utils/dates";

/**
 * Pure Voucher API Service (ADR-0002):
 * Strictly encapsulates HTTP requests to backend admin voucher endpoints.
 * Zero mock fallback data, zero localStorage.
 */
export const voucherService = {
  /**
   * Retrieves list of vouchers with optional filters (status, type, search keyword).
   */
  async getVouchers(
    filters: VoucherFilterParams = {},
  ): Promise<PagedList<Voucher>> {
    const res = await api.get("/admin/vouchers", {
      query: {
        page: filters.page,
        limit: filters.limit,
        status: filters.status || undefined,
        type: filters.discountType || undefined,
        q: filters.query || undefined,
      },
    });
    return toPagedList(res, filters);
  },

  /**
   * How many vouchers there are in total and in each status, counted by the backend (one small
   * answer per status; `meta.total` is the real count).
   */
  async getStatusCounts(): Promise<Record<string, number>> {
    const statuses = ["", "ACTIVE", "UPCOMING", "EXPIRED", "DISABLED"] as const;
    const pages = await Promise.all(
      statuses.map((status) => this.getVouchers({ status, limit: 1 })),
    );
    return Object.fromEntries(
      statuses.map((status, index) => [status, pages[index].total]),
    );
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
        type: data.discountType,
        value: data.discountValue,
        // Only a percentage voucher can have a cap: the backend refuses one on a fixed amount
        maxDiscount:
          data.discountType === "PERCENTAGE" ? data.maxDiscountAmount : undefined,
        minOrderValue: data.minOrderValue,
        totalLimit: data.usageLimit,
        perUserLimit: data.usagePerUser,
        startsAt: dayToIso(data.startDate, "start"),
        endsAt: dayToIso(data.endDate, "end"),
        active: true,
        ...(data.notifyCustomers ? { notifyCustomers: true } : {}),
      },
    });
    return res.data;
  },

  /**
   * Updates an existing voucher campaign. The cap is always spelled out: `null` removes it (the
   * field was emptied, or the voucher is now a fixed amount, which cannot have one).
   */
  async updateVoucher(
    id: string,
    data: Partial<VoucherFormValues>,
  ): Promise<Voucher> {
    const body: {
      name?: string;
      type?: "PERCENTAGE" | "FIXED_AMOUNT";
      value?: number;
      maxDiscount?: number | null;
      minOrderValue?: number;
      totalLimit?: number;
      perUserLimit?: number;
      startsAt?: string;
      endsAt?: string;
    } = {};

    if (data.name !== undefined) body.name = data.name.trim();
    if (data.discountType !== undefined) body.type = data.discountType;
    if (data.discountValue !== undefined) body.value = data.discountValue;
    if (data.discountType === "FIXED_AMOUNT") {
      body.maxDiscount = null;
    } else if (data.discountType === "PERCENTAGE") {
      body.maxDiscount = data.maxDiscountAmount ?? null;
    } else if (data.maxDiscountAmount !== undefined) {
      body.maxDiscount = data.maxDiscountAmount;
    }
    if (data.minOrderValue !== undefined) body.minOrderValue = data.minOrderValue;
    if (data.usageLimit !== undefined) body.totalLimit = data.usageLimit;
    if (data.usagePerUser !== undefined) body.perUserLimit = data.usagePerUser;
    if (data.startDate !== undefined) body.startsAt = dayToIso(data.startDate, "start");
    if (data.endDate !== undefined) body.endsAt = dayToIso(data.endDate, "end");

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

  /**
   * Broadcasts an active voucher notification to customers (backend enforces 5-minute cooldown).
   */
  async notifyVoucher(id: string): Promise<NotifyVoucherResponse> {
    const res = await api.post("/admin/vouchers/{id}/notify", {
      params: { id },
      idempotencyKey: createIdempotencyKey(),
    });
    return res.data;
  },
};
