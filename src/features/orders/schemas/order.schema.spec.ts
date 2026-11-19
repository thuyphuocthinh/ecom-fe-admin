import { describe, it, expect } from "vitest";
import { cancelOrderSchema } from "./order.schema";

describe("cancelOrderSchema", () => {
  it("chấp nhận lý do hủy đơn hợp lệ từ 3 đến 500 ký tự", () => {
    const valid = cancelOrderSchema.safeParse({
      reason: "Khách gọi yêu cầu hủy đơn hàng do đặt nhầm sản phẩm",
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.reason).toBe(
        "Khách gọi yêu cầu hủy đơn hàng do đặt nhầm sản phẩm"
      );
    }
  });

  it("tự động trim khoảng trắng đầu cuối", () => {
    const valid = cancelOrderSchema.safeParse({
      reason: "   Sản phẩm hết hàng trong kho   ",
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.reason).toBe("Sản phẩm hết hàng trong kho");
    }
  });

  it("từ chối khi lý do rỗng hoặc dưới 3 ký tự", () => {
    const empty = cancelOrderSchema.safeParse({ reason: "" });
    expect(empty.success).toBe(false);

    const tooShort = cancelOrderSchema.safeParse({ reason: "ab" });
    expect(tooShort.success).toBe(false);
  });

  it("từ chối khi lý do vượt quá 500 ký tự", () => {
    const tooLong = cancelOrderSchema.safeParse({
      reason: "a".repeat(501),
    });
    expect(tooLong.success).toBe(false);
  });
});
