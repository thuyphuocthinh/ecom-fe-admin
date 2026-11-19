import { z } from "zod";

export const cancelOrderSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(3, { message: "Lý do hủy đơn phải có ít nhất 3 ký tự" })
    .max(500, { message: "Lý do hủy đơn không được vượt quá 500 ký tự" }),
});

export type CancelOrderFormValues = z.infer<typeof cancelOrderSchema>;
