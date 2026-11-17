import { z } from "zod";

export const roleFormSchema = z.object({
  code: z
    .string()
    .min(2, "Mã vai trò phải có ít nhất 2 ký tự")
    .max(50, "Mã vai trò tối đa 50 ký tự")
    .regex(
      /^[A-Z0-9_]+$/,
      "Mã vai trò chỉ chứa chữ hoa, số và dấu gạch dưới (VD: ORDER_MANAGER)"
    ),
  name: z
    .string()
    .min(2, "Tên vai trò phải có ít nhất 2 ký tự")
    .max(100, "Tên vai trò tối đa 100 ký tự"),
  description: z.string().max(255, "Mô tả tối đa 255 ký tự").optional(),
  permissionIds: z
    .array(z.string())
    .min(1, "Vui lòng chọn ít nhất 1 quyền hạn"),
});

export type RoleFormValues = z.infer<typeof roleFormSchema>;
