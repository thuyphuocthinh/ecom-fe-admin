import { describe, it, expect } from "vitest";
import { generateRandomPassword } from "./password.util";

describe("generateRandomPassword utility", () => {
  it("sinh mật khẩu với độ dài mặc định là 16 ký tự", () => {
    const pwd = generateRandomPassword();
    expect(pwd).toHaveLength(16);
    expect(typeof pwd).toBe("string");
  });

  it("sinh mật khẩu theo độ dài tùy chọn được truyền vào", () => {
    expect(generateRandomPassword(8)).toHaveLength(8);
    expect(generateRandomPassword(24)).toHaveLength(24);
  });

  it("chỉ chứa các ký tự nằm trong bảng ký tự cho phép", () => {
    const allowed =
      /^[ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%^&*]+$/;
    for (let i = 0; i < 50; i++) {
      const pwd = generateRandomPassword(16);
      expect(pwd).toMatch(allowed);
    }
  });

  it("các lần sinh liên tiếp không trả về chuỗi trùng nhau", () => {
    const pwd1 = generateRandomPassword(16);
    const pwd2 = generateRandomPassword(16);
    expect(pwd1).not.toBe(pwd2);
  });
});
