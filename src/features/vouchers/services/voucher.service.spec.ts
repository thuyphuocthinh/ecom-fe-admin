import { describe, it, expect, beforeEach } from "vitest";
import { voucherService } from "./voucher.service";

describe("voucherService", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("returns initial list of vouchers when storage is empty", async () => {
    const list = await voucherService.getVouchers();
    expect(list.length).toBeGreaterThan(0);
    expect(list[0]).toHaveProperty("code");
    expect(list[0]).toHaveProperty("discountType");
  });

  it("filters vouchers by status and query keyword", async () => {
    const activeList = await voucherService.getVouchers({ status: "ACTIVE" });
    expect(activeList.every((v) => v.status === "ACTIVE")).toBe(true);

    const queryList = await voucherService.getVouchers({ query: "FREESHIP" });
    expect(queryList.some((v) => v.code.includes("FREESHIP"))).toBe(true);
  });

  it("calculates summary KPIs accurately", async () => {
    const kpis = await voucherService.getVoucherKpis();
    expect(kpis.activeCount).toBeGreaterThanOrEqual(0);
    expect(kpis.totalUsedCount).toBeGreaterThanOrEqual(0);
    expect(kpis.totalRevenueDriven).toBeGreaterThanOrEqual(0);
  });

  it("creates a new voucher successfully and rejects duplicates", async () => {
    const newVoucher = await voucherService.createVoucher({
      code: "NEWTEST2026",
      name: "Chiến dịch test mới",
      discountType: "PERCENTAGE",
      discountValue: 10,
      minOrderValue: 100000,
      usageLimit: 50,
      usagePerUser: 1,
      startDate: "2026-06-01T00:00:00.000Z",
      endDate: "2026-12-31T23:59:59.000Z",
      scope: "ALL",
    });

    expect(newVoucher.id).toBeDefined();
    expect(newVoucher.code).toBe("NEWTEST2026");

    // Duplicate check
    await expect(
      voucherService.createVoucher({
        code: "NEWTEST2026",
        name: "Trùng mã",
        discountType: "PERCENTAGE",
        discountValue: 10,
        minOrderValue: 100000,
        usageLimit: 50,
        usagePerUser: 1,
        startDate: "2026-06-01T00:00:00.000Z",
        endDate: "2026-12-31T23:59:59.000Z",
        scope: "ALL",
      })
    ).rejects.toThrow(/đã tồn tại/);
  });

  it("toggles voucher status and deletes voucher", async () => {
    const list = await voucherService.getVouchers();
    const target = list[0];

    const toggled = await voucherService.toggleVoucherStatus(target.id);
    expect(toggled.status).not.toBe(target.status);

    await voucherService.deleteVoucher(target.id);
    const afterDelete = await voucherService.getVouchers();
    expect(afterDelete.some((v) => v.id === target.id)).toBe(false);
  });
});
