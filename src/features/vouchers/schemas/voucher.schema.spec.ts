import { describe, it, expect } from "vitest";
import { voucherFormSchema } from "./voucher.schema";

describe("voucherFormSchema", () => {
  const validVoucher = {
    code: "SUMMER2026",
    name: "Ưu đãi chào hè 2026",
    description: "Giảm 15% cho mọi đơn hàng thời trang",
    discountType: "PERCENTAGE" as const,
    discountValue: 15,
    maxDiscountAmount: 50000,
    minOrderValue: 200000,
    usageLimit: 100,
    usagePerUser: 1,
    startDate: "2026-06-01T00:00:00.000Z",
    endDate: "2026-06-30T23:59:59.000Z",
    scope: "ALL" as const,
  };

  it("accepts valid percentage voucher data", () => {
    const result = voucherFormSchema.safeParse(validVoucher);
    expect(result.success).toBe(true);
  });

  it("accepts valid fixed amount voucher", () => {
    const fixedVoucher = {
      ...validVoucher,
      code: "GIAM50K",
      discountType: "FIXED_AMOUNT" as const,
      discountValue: 50000,
    };
    const result = voucherFormSchema.safeParse(fixedVoucher);
    expect(result.success).toBe(true);
  });

  it("accepts valid free shipping voucher", () => {
    const freeshipVoucher = {
      ...validVoucher,
      code: "FREESHIP_MAX",
      discountType: "FREE_SHIPPING" as const,
      discountValue: 0,
    };
    const result = voucherFormSchema.safeParse(freeshipVoucher);
    expect(result.success).toBe(true);
  });

  it("rejects invalid voucher code with lowercase or special characters", () => {
    const result = voucherFormSchema.safeParse({
      ...validVoucher,
      code: "invalid code!",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toContain("Mã chỉ chứa chữ in hoa không dấu");
    }
  });

  it("rejects percentage over 100%", () => {
    const result = voucherFormSchema.safeParse({
      ...validVoucher,
      discountType: "PERCENTAGE",
      discountValue: 120,
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.message.includes("1% đến 100%"))).toBe(true);
    }
  });

  it("rejects endDate that is before or equal to startDate", () => {
    const result = voucherFormSchema.safeParse({
      ...validVoucher,
      startDate: "2026-06-15T00:00:00.000Z",
      endDate: "2026-06-10T00:00:00.000Z",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.message.includes("sau thời gian bắt đầu"))).toBe(true);
    }
  });
});
