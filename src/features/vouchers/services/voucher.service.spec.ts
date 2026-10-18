import { describe, it, expect, vi, beforeEach } from "vitest";
import { api, ApiError } from "@/libs/api";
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
    scope: "ALL",
    createdAt: "2026-05-25T10:00:00.000Z",
  };

  it("getVouchers: calls GET /admin/vouchers with query filters", async () => {
    const getSpy = vi.spyOn(api, "get").mockResolvedValueOnce({
      data: [mockVoucher],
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
    expect(result).toEqual([mockVoucher]);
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
      startDate: "2026-06-01T00:00:00.000Z",
      endDate: "2026-08-31T23:59:59.000Z",
      scope: "ALL",
    };

    const result = await voucherService.createVoucher(formValues);

    expect(postSpy).toHaveBeenCalledWith("/admin/vouchers", {
      body: expect.objectContaining({
        code: "SUMMER2026",
        name: "Ưu đãi chào hè rực rỡ",
        type: "PERCENTAGE",
        value: 15,
        totalLimit: 200,
        perUserLimit: 1,
        active: true,
      }),
    });
    expect(result).toEqual(mockVoucher);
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
      startDate: "2026-06-01T00:00:00.000Z",
      endDate: "2026-12-31T23:59:59.000Z",
      scope: "ALL",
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
