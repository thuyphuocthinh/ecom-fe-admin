import { z } from "zod";

const number = (message: string) => z.number({ message });

/**
 * What the backend accepts for a voucher (it refuses anything else with `VOU-010`), so a mistake is
 * shown beside its field instead of after a round trip. A voucher takes a percentage or a fixed
 * amount off; the backend has no free-shipping voucher and no per-category or per-product scope.
 */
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
    name: z
      .string()
      .trim()
      .min(3, "Vui lòng nhập tên chiến dịch khuyến mãi (tối thiểu 3 ký tự).")
      .max(120, "Tên chiến dịch tối đa 120 ký tự."),
    discountType: z.enum(["PERCENTAGE", "FIXED_AMOUNT"]),
    discountValue: number("Vui lòng nhập mức giảm."),
    /** Only a percentage voucher has a cap; empty means no cap */
    maxDiscountAmount: z
      .number({ message: "Giảm tối đa phải là một số." })
      .optional(),
    minOrderValue: number("Vui lòng nhập giá trị đơn tối thiểu (nhập 0 nếu không có)."),
    usageLimit: number("Vui lòng nhập tổng lượt phát hành."),
    usagePerUser: number("Vui lòng nhập lượt dùng mỗi khách."),
    startDate: z.string().min(1, "Vui lòng chọn ngày bắt đầu."),
    endDate: z.string().min(1, "Vui lòng chọn ngày kết thúc."),
    notifyCustomers: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    const issue = (path: keyof typeof data, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message });

    // The amount off
    if (data.discountType === "PERCENTAGE") {
      if (!Number.isInteger(data.discountValue) || data.discountValue < 1 || data.discountValue > 100) {
        issue("discountValue", "Mức giảm theo phần trăm phải là số nguyên từ 1% đến 100%.");
      }
    } else if (!(data.discountValue > 0)) {
      issue("discountValue", "Số tiền giảm phải lớn hơn 0.");
    }

    // The cap: only for a percentage, and above 0 when given
    if (
      data.discountType === "PERCENTAGE" &&
      data.maxDiscountAmount !== undefined &&
      !(data.maxDiscountAmount > 0)
    ) {
      issue("maxDiscountAmount", "Giảm tối đa phải lớn hơn 0 (để trống nếu không giới hạn).");
    }

    if (data.minOrderValue < 0) {
      issue("minOrderValue", "Giá trị đơn tối thiểu không được âm.");
    }

    // The limits
    if (!Number.isInteger(data.usageLimit) || data.usageLimit < 1) {
      issue("usageLimit", "Tổng lượt phát hành phải là số nguyên từ 1 trở lên.");
    }
    if (!Number.isInteger(data.usagePerUser) || data.usagePerUser < 1) {
      issue("usagePerUser", "Lượt dùng mỗi khách phải là số nguyên từ 1 trở lên.");
    } else if (Number.isInteger(data.usageLimit) && data.usagePerUser > data.usageLimit) {
      issue("usagePerUser", "Lượt dùng mỗi khách không được lớn hơn tổng lượt phát hành.");
    }

    // The days (a voucher may start and end on the same day)
    if (data.startDate && data.endDate && data.endDate < data.startDate) {
      issue("endDate", "Ngày kết thúc không được trước ngày bắt đầu.");
    }
  });

export type VoucherFormValues = z.infer<typeof voucherFormSchema>;
