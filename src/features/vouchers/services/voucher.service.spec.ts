import { describe, it, expect, vi, beforeEach } from "vitest";
import { api, ApiError } from "@/libs/api";
import { dayToIso } from "../utils/dates";
import { voucherService } from "./voucher.service";
import type { Voucher, VoucherKpiSummary } from "../types/voucher.types";
import type { VoucherFormValues } from "../schemas/voucher.schema";

describe("voucherService (Pure API)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  const mockVoucher: Voucher = {
    id: "vouch-001",
    code: "SUMMER2026",
    name: "Ưu đãi chào hè rực rỡ",
    discountType: "PERCENTAGE",
    discountValue: 15,
    maxDiscountAmount: 50000,
    minOrderValue: 250000,
    usageLimit: 200,
    usagePerUser: 1,
    usedCount: 78,
    startDate: "2026-06-01T00:00:00.000Z",
    endDate: "2026-08-31T23:59:59.000Z",
    status: "ACTIVE",
    createdAt: "2026-05-25T10:00:00.000Z",
  };

  it("getVouchers: calls GET /admin/vouchers with query filters", async () => {
    const getSpy = vi.spyOn(api, "get").mockResolvedValueOnce({
      data: [mockVoucher],
      meta: { page: 1, limit: 10, total: 25, totalPages: 3, hasMore: true },
      replayed: false,
    });

    const result = await voucherService.getVouchers({
      status: "ACTIVE",
      discountType: "PERCENTAGE",
      query: "SUMMER",
    });

    expect(getSpy).toHaveBeenCalledWith("/admin/vouchers", {
      query: {
        status: "ACTIVE",
        type: "PERCENTAGE",
        q: "SUMMER",
      },
    });
    expect(result).toEqual({
      items: [mockVoucher],
      page: 1,
      limit: 10,
      total: 25,
      totalPages: 3,
    });
  });

  it("getStatusCounts: counts all vouchers and each status with one small request each", async () => {
    const totals: Record<string, number> = {
      "": 40,
      ACTIVE: 10,
      UPCOMING: 5,
      EXPIRED: 20,
      DISABLED: 5,
    };
    const getSpy = vi.spyOn(api, "get").mockImplementation((async (
      _path: string,
      options?: { query?: { status?: string } },
    ) => ({
      data: [],
      meta: {
        page: 1,
        limit: 1,
        total: totals[options?.query?.status ?? ""],
        totalPages: 1,
        hasMore: false,
      },
      replayed: false,
    })) as never);

    const counts = await voucherService.getStatusCounts();

    expect(counts).toEqual(totals);
    expect(getSpy).toHaveBeenCalledTimes(5);
  });

  it("getVoucherById: calls GET /admin/vouchers/{id}", async () => {
    const getSpy = vi.spyOn(api, "get").mockResolvedValueOnce({
      data: mockVoucher,
      replayed: false,
    });

    const result = await voucherService.getVoucherById("vouch-001");

    expect(getSpy).toHaveBeenCalledWith("/admin/vouchers/{id}", {
      params: { id: "vouch-001" },
    });
    expect(result).toEqual(mockVoucher);
  });

  it("getVoucherKpis: calls GET /admin/vouchers/kpis", async () => {
    const mockKpis: VoucherKpiSummary = {
      activeCount: 5,
      totalUsedCount: 120,
      totalRevenueDriven: 45000000,
      totalDiscountAmount: 5400000,
    };

    const getSpy = vi.spyOn(api, "get").mockResolvedValueOnce({
      data: mockKpis,
      replayed: false,
    });

    const result = await voucherService.getVoucherKpis();

    expect(getSpy).toHaveBeenCalledWith("/admin/vouchers/kpis");
    expect(result).toEqual(mockKpis);
  });

  it("createVoucher: calls POST /admin/vouchers with mapped payload", async () => {
    const postSpy = vi.spyOn(api, "post").mockResolvedValueOnce({
      data: mockVoucher,
      replayed: false,
    });

    const formValues: VoucherFormValues = {
      code: "SUMMER2026",
      name: "Ưu đãi chào hè rực rỡ",
      discountType: "PERCENTAGE",
      discountValue: 15,
      maxDiscountAmount: 50000,
      minOrderValue: 250000,
      usageLimit: 200,
      usagePerUser: 1,
      startDate: "2026-06-01",
      endDate: "2026-08-31",
    };

    const result = await voucherService.createVoucher(formValues);

    expect(postSpy).toHaveBeenCalledWith("/admin/vouchers", {
      body: expect.objectContaining({
        code: "SUMMER2026",
        name: "Ưu đãi chào hè rực rỡ",
        type: "PERCENTAGE",
        value: 15,
        maxDiscount: 50000,
        totalLimit: 200,
        perUserLimit: 1,
        // The end day lasts until its last moment, so the voucher still works on August 31
        startsAt: dayToIso("2026-06-01", "start"),
        endsAt: dayToIso("2026-08-31", "end"),
        active: true,
      }),
    });
    expect(result).toEqual(mockVoucher);
  });

  it("createVoucher: sends no cap for a fixed-amount voucher, which cannot have one", async () => {
    const postSpy = vi.spyOn(api, "post").mockResolvedValueOnce({
      data: mockVoucher,
      replayed: false,
    });

    await voucherService.createVoucher({
      code: "GIAM50K",
      name: "Giảm 50k",
      discountType: "FIXED_AMOUNT",
      discountValue: 50000,
      maxDiscountAmount: 100000, // typed before the type was switched
      minOrderValue: 0,
      usageLimit: 10,
      usagePerUser: 1,
      startDate: "2026-06-01",
      endDate: "2026-06-30",
    });

    const body = postSpy.mock.calls[0][1]?.body as { maxDiscount?: number };
    expect(body.maxDiscount).toBeUndefined();
  });

  it("createVoucher: throws ApiError on conflict without mock fallback", async () => {
    vi.spyOn(api, "post").mockRejectedValueOnce(
      new ApiError({
        status: 409,
        code: "VOU-008",
        message: "Mã voucher này đã tồn tại, vui lòng chọn mã khác.",
      })
    );

    const formValues: VoucherFormValues = {
      code: "EXISTING_CODE",
      name: "Trùng mã",
      discountType: "PERCENTAGE",
      discountValue: 10,
      minOrderValue: 100000,
      usageLimit: 50,
      usagePerUser: 1,
      startDate: "2026-06-01",
      endDate: "2026-12-31",
    };

    await expect(voucherService.createVoucher(formValues)).rejects.toThrow(
      "Mã voucher này đã tồn tại"
    );
  });

  it("updateVoucher: calls PATCH /admin/vouchers/{id}", async () => {
    const updatedVoucher = { ...mockVoucher, name: "Tên mới" };
    const patchSpy = vi.spyOn(api, "patch").mockResolvedValueOnce({
      data: updatedVoucher,
      replayed: false,
    });

    const result = await voucherService.updateVoucher("vouch-001", {
      name: "Tên mới",
    });

    expect(patchSpy).toHaveBeenCalledWith("/admin/vouchers/{id}", {
      params: { id: "vouch-001" },
      body: { name: "Tên mới" },
    });
    expect(result).toEqual(updatedVoucher);
  });

  it("updateVoucher: removes the cap (null) when a percentage voucher's cap field was emptied", async () => {
    const patchSpy = vi.spyOn(api, "patch").mockResolvedValueOnce({
      data: mockVoucher,
      replayed: false,
    });

    await voucherService.updateVoucher("vouch-001", {
      discountType: "PERCENTAGE",
      discountValue: 10,
      maxDiscountAmount: undefined,
    });

    const body = patchSpy.mock.calls[0][1]?.body as { maxDiscount?: number | null };
    expect(body.maxDiscount).toBeNull();
  });

  it("updateVoucher: removes the cap (null) when the voucher becomes a fixed amount", async () => {
    const patchSpy = vi.spyOn(api, "patch").mockResolvedValueOnce({
      data: mockVoucher,
      replayed: false,
    });

    await voucherService.updateVoucher("vouch-001", {
      discountType: "FIXED_AMOUNT",
      discountValue: 50000,
      maxDiscountAmount: 50000,
    });

    const body = patchSpy.mock.calls[0][1]?.body as { maxDiscount?: number | null };
    expect(body.maxDiscount).toBeNull();
  });

  it("updateVoucher: keeps a cap that is still filled in", async () => {
    const patchSpy = vi.spyOn(api, "patch").mockResolvedValueOnce({
      data: mockVoucher,
      replayed: false,
    });

    await voucherService.updateVoucher("vouch-001", {
      discountType: "PERCENTAGE",
      discountValue: 10,
      maxDiscountAmount: 70000,
    });

    const body = patchSpy.mock.calls[0][1]?.body as { maxDiscount?: number | null };
    expect(body.maxDiscount).toBe(70000);
  });

  it("toggleVoucherStatus: flips status and calls PATCH /admin/vouchers/{id}/status", async () => {
    vi.spyOn(api, "get").mockResolvedValueOnce({
      data: { ...mockVoucher, status: "ACTIVE" },
      replayed: false,
    });
    const patchSpy = vi.spyOn(api, "patch").mockResolvedValueOnce({
      data: { ...mockVoucher, status: "DISABLED" },
      replayed: false,
    });

    const result = await voucherService.toggleVoucherStatus("vouch-001");

    expect(patchSpy).toHaveBeenCalledWith("/admin/vouchers/{id}/status", {
      params: { id: "vouch-001" },
      body: { active: false },
    });
    expect(result.status).toBe("DISABLED");
  });

  it("deleteVoucher: calls DELETE /admin/vouchers/{id}", async () => {
    const deleteSpy = vi.spyOn(api, "delete").mockResolvedValueOnce({
      data: null,
      replayed: false,
    });

    await voucherService.deleteVoucher("vouch-001");

    expect(deleteSpy).toHaveBeenCalledWith("/admin/vouchers/{id}", {
      params: { id: "vouch-001" },
    });
  });

  it("deleteVoucher: throws ApiError if voucher has orders", async () => {
    vi.spyOn(api, "delete").mockRejectedValueOnce(
      new ApiError({
        status: 409,
        code: "VOU-009",
        message: "Không thể xóa voucher đã phát sinh đơn hàng.",
      })
    );

    await expect(voucherService.deleteVoucher("vouch-001")).rejects.toThrow(
      "Không thể xóa voucher đã phát sinh đơn hàng."
    );
  });
});
