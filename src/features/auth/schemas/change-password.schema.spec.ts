import { describe, it, expect } from "vitest";
import { changePasswordSchema } from "./change-password.schema";

describe("changePasswordSchema", () => {
  it("chấp nhận dữ liệu hợp lệ khi mật khẩu mới thỏa mãn và khớp xác nhận", () => {
    const valid = changePasswordSchema.safeParse({
      currentPassword: "OldPassword123!",
      newPassword: "NewSecretPassword456@",
      confirmPassword: "NewSecretPassword456@",
    });
    expect(valid.success).toBe(true);
  });

  it("từ chối khi mật khẩu hiện tại dưới 8 ký tự", () => {
    const invalid = changePasswordSchema.safeParse({
      currentPassword: "short",
      newPassword: "NewSecretPassword456@",
      confirmPassword: "NewSecretPassword456@",
    });
    expect(invalid.success).toBe(false);
  });

  it("từ chối khi xác nhận mật khẩu mới không khớp", () => {
    const invalid = changePasswordSchema.safeParse({
      currentPassword: "OldPassword123!",
      newPassword: "NewSecretPassword456@",
      confirmPassword: "DifferentPassword789#",
    });
    expect(invalid.success).toBe(false);
    if (!invalid.success) {
      expect(invalid.error.issues[0]?.message).toBe(
        "Xác nhận mật khẩu mới không khớp"
      );
    }
  });

  it("từ chối khi mật khẩu mới trùng với mật khẩu hiện tại", () => {
    const invalid = changePasswordSchema.safeParse({
      currentPassword: "SamePassword123!",
      newPassword: "SamePassword123!",
      confirmPassword: "SamePassword123!",
    });
    expect(invalid.success).toBe(false);
    if (!invalid.success) {
      expect(invalid.error.issues[0]?.message).toBe(
        "Mật khẩu mới không được trùng với mật khẩu hiện tại"
      );
    }
  });
});
