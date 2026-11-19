import { z } from "zod";
import { AVAILABLE_STAFF_ROLES, type StaffRole } from "../types/staff.types";

export const createStaffSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "Họ và tên nhân sự phải có ít nhất 2 ký tự")
    .max(255, "Họ và tên không được vượt quá 255 ký tự"),
  email: z
    .string()
    .trim()
    .email("Địa chỉ email không đúng định dạng")
    .max(255, "Email không được vượt quá 255 ký tự"),
  role: z.enum(AVAILABLE_STAFF_ROLES as [StaffRole, ...StaffRole[]], {
    error: "Vui lòng chọn 1 vai trò hợp lệ cho nhân viên",
  }),
});

export type CreateStaffFormValues = z.infer<typeof createStaffSchema>;

export const resetStaffPasswordSchema = z.object({
  newPassword: z
    .string()
    .min(8, "Mật khẩu mới phải có tối thiểu 8 ký tự")
    .max(100, "Mật khẩu không được dài quá 100 ký tự"),
});

export type ResetStaffPasswordFormValues = z.infer<
  typeof resetStaffPasswordSchema
>;
