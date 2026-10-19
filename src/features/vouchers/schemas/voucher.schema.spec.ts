import { describe, it, expect } from "vitest";
import { voucherFormSchema } from "./voucher.schema";

describe("voucherFormSchema", () => {
  const validVoucher = {
    code: "SUMMER2026",
    name: "Ưu đãi chào hè 2026",
    discountType: "PERCENTAGE" as const,
    discountValue: 15,
    maxDiscountAmount: 50000,
    minOrderValue: 200000,
    usageLimit: 100,
    usagePerUser: 1,
    startDate: "2026-06-01",
    endDate: "2026-06-30",
  };

  /** The message beside a field, or undefined when the field is fine */
  const messageFor = (data: unknown, field: string) => {
    const result = voucherFormSchema.safeParse(data);
    if (result.success) return undefined;
    return result.error.issues.find((i) => i.path[0] === field)?.message;
  };

  it("accepts a valid percentage voucher", () => {
    expect(voucherFormSchema.safeParse(validVoucher).success).toBe(true);
  });

  it("accepts a valid fixed amount voucher", () => {
    const result = voucherFormSchema.safeParse({
      ...validVoucher,
      code: "GIAM50K",
      discountType: "FIXED_AMOUNT",
      discountValue: 50000,
      maxDiscountAmount: undefined,
    });
    expect(result.success).toBe(true);
  });

  it("accepts a percentage voucher with no cap (empty means no cap)", () => {
    expect(
      voucherFormSchema.safeParse({ ...validVoucher, maxDiscountAmount: undefined }).success,
    ).toBe(true);
  });

  it("has no free-shipping type: the backend cannot make that voucher", () => {
    expect(
      voucherFormSchema.safeParse({ ...validVoucher, discountType: "FREE_SHIPPING" }).success,
    ).toBe(false);
  });

  it("rejects a code with lowercase letters or special characters", () => {
    expect(messageFor({ ...validVoucher, code: "invalid code!" }, "code")).toContain(
      "Mã chỉ chứa chữ in hoa không dấu",
    );
  });

  it.each([0, 101, 120, 10.5])("rejects a percentage of %s", (value) => {
    expect(messageFor({ ...validVoucher, discountValue: value }, "discountValue")).toContain(
      "số nguyên từ 1% đến 100%",
    );
  });

  it("rejects a fixed amount of 0 or less", () => {
    expect(
      messageFor(
        { ...validVoucher, discountType: "FIXED_AMOUNT", discountValue: 0, maxDiscountAmount: undefined },
        "discountValue",
      ),
    ).toContain("lớn hơn 0");
  });

  it("rejects a cap of 0 on a percentage voucher", () => {
    expect(messageFor({ ...validVoucher, maxDiscountAmount: 0 }, "maxDiscountAmount")).toContain(
      "lớn hơn 0",
    );
  });

  it("rejects a voucher that lets one customer use more than the whole issue", () => {
    expect(
      messageFor({ ...validVoucher, usageLimit: 5, usagePerUser: 6 }, "usagePerUser"),
    ).toContain("không được lớn hơn tổng lượt phát hành");
  });

  it.each([0, 1.5])("rejects a total of %s uses", (limit) => {
    expect(messageFor({ ...validVoucher, usageLimit: limit }, "usageLimit")).toBeDefined();
  });

  it("rejects a negative minimum order", () => {
    expect(messageFor({ ...validVoucher, minOrderValue: -1 }, "minOrderValue")).toContain(
      "không được âm",
    );
  });

  it("says what is missing when a number field is empty (NaN)", () => {
    expect(messageFor({ ...validVoucher, discountValue: Number.NaN }, "discountValue")).toBe(
      "Vui lòng nhập mức giảm.",
    );
  });

  it("rejects an end day before the start day", () => {
    expect(
      messageFor({ ...validVoucher, startDate: "2026-06-15", endDate: "2026-06-10" }, "endDate"),
    ).toContain("không được trước ngày bắt đầu");
  });

  it("accepts a one-day voucher (starts and ends the same day)", () => {
    expect(
      voucherFormSchema.safeParse({ ...validVoucher, startDate: "2026-06-15", endDate: "2026-06-15" })
        .success,
    ).toBe(true);
  });
});
