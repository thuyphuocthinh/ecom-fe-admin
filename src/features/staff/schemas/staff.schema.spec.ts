import { describe, it, expect } from "vitest";
import { createStaffSchema, resetStaffPasswordSchema } from "./staff.schema";

describe("Staff Zod Schemas", () => {
  describe("createStaffSchema", () => {
    it("passes with valid staff creation inputs", () => {
      const validData = {
        email: "staff@company.com",
        displayName: "Nguyễn Văn A",
        role: "WAREHOUSE_STAFF",
      };
      const result = createStaffSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("fails when email is invalid format", () => {
      const invalidData = {
        email: "not-an-email",
        displayName: "Nguyễn Văn A",
        role: "OPS_MANAGER",
      };
      const result = createStaffSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain(
          "không đúng định dạng",
        );
      }
    });

    it("fails when role is CUSTOMER (không nằm trong AVAILABLE_STAFF_ROLES)", () => {
      const invalidData = {
        email: "staff@company.com",
        displayName: "Nguyễn Văn A",
        role: "CUSTOMER",
      };
      const result = createStaffSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe("resetStaffPasswordSchema", () => {
    it("passes when password has at least 8 characters", () => {
      const valid = { newPassword: "SuperStrongPassword123!" };
      expect(resetStaffPasswordSchema.safeParse(valid).success).toBe(true);
    });

    it("fails when password is too short (< 8 chars)", () => {
      const invalid = { newPassword: "Aa1!" };
      const res = resetStaffPasswordSchema.safeParse(invalid);
      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.error.issues[0].message).toContain("tối thiểu 8 ký tự");
      }
    });
  });
});
