import { z } from "zod";

export const staffReplyTicketSchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập nội dung phản hồi gửi khách hàng.")
    .max(4000, "Nội dung phản hồi tối đa 4000 ký tự."),
});

export type StaffReplyTicketFormValues = z.infer<typeof staffReplyTicketSchema>;
