import { z } from "zod";

export const voucherFormSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(3, "Mã voucher tối thiểu 3 ký tự.")
      .max(20, "Mã voucher tối đa 20 ký tự.")
      .regex(
        /^[A-Z0-9_-]+$/,
        "Mã chỉ chứa chữ in hoa không dấu, số, gạch ngang (-) hoặc gạch dưới (_)."
      ),
    name: z.string().trim().min(3, "Vui lòng nhập tên chiến dịch khuyến mãi (tối thiểu 3 ký tự)."),
    description: z.string().trim().optional(),
    discountType: z.enum(["PERCENTAGE", "FIXED_AMOUNT", "FREE_SHIPPING"]),
    discountValue: z.number().min(0, "Giá trị giảm không được âm."),
    maxDiscountAmount: z.number().min(0, "Giảm tối đa không được âm.").optional(),
    minOrderValue: z.number().min(0, "Giá trị đơn tối thiểu không được âm."),
    usageLimit: z.number().min(1, "Tổng lượt dùng tối thiểu là 1."),
    usagePerUser: z.number().min(1, "Lượt dùng mỗi khách tối thiểu là 1."),
    startDate: z.string().min(1, "Vui lòng chọn ngày bắt đầu."),
    endDate: z.string().min(1, "Vui lòng chọn ngày kết thúc."),
    scope: z.enum(["ALL", "CATEGORY", "PRODUCT"]),
  })
  .superRefine((data, ctx) => {
    // 1. Kiểm tra mức giảm % (phải từ 1% đến 100%)
    if (data.discountType === "PERCENTAGE" && (data.discountValue <= 0 || data.discountValue > 100)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["discountValue"],
        message: "Mức giảm theo phần trăm phải từ 1% đến 100%.",
      });
    }

    // 2. Ngày kết thúc phải sau ngày bắt đầu
    if (data.startDate && data.endDate) {
      const start = new Date(data.startDate).getTime();
      const end = new Date(data.endDate).getTime();
      if (!isNaN(start) && !isNaN(end) && end <= start) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["endDate"],
          message: "Thời gian kết thúc phải diễn ra sau thời gian bắt đầu.",
        });
      }
    }
  });

export type VoucherFormValues = z.infer<typeof voucherFormSchema>;
