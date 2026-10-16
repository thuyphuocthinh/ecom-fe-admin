import { describe, it, expect } from "vitest";
import { loginSchema } from "./login.schema";

describe("loginSchema validation", () => {
  it("passes when valid admin credentials are provided", () => {
    const validData = {
      email: "admin@ecom.local",
      password: "securePassword123",
    };
    const result = loginSchema.safeParse(validData);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("admin@ecom.local");
      expect(result.data.password).toBe("securePassword123");
    }
  });

  it("trims whitespace from email", () => {
    const dataWithSpaces = {
      email: "  admin@ecom.local   ",
      password: "password123",
    };
    const result = loginSchema.safeParse(dataWithSpaces);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("admin@ecom.local");
    }
  });

  it("fails when email is empty", () => {
    const emptyEmail = {
      email: "",
      password: "password123",
    };
    const result = loginSchema.safeParse(emptyEmail);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe("Vui lòng nhập địa chỉ email");
    }
  });

  it("fails when email format is invalid", () => {
    const invalidEmail = {
      email: "not-an-email",
      password: "password123",
    };
    const result = loginSchema.safeParse(invalidEmail);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe("Định dạng email không hợp lệ");
    }
  });

  it("fails when password is empty", () => {
    const emptyPassword = {
      email: "admin@ecom.local",
      password: "",
    };
    const result = loginSchema.safeParse(emptyPassword);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe("Vui lòng nhập mật khẩu");
    }
  });

  it("fails when password has fewer than 6 characters", () => {
    const shortPassword = {
      email: "admin@ecom.local",
      password: "123",
    };
    const result = loginSchema.safeParse(shortPassword);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe("Mật khẩu phải có ít nhất 6 ký tự");
    }
  });
});
