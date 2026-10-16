import { z } from "zod";

export const createAdjustStockSchema = (reserved: number) =>
  z.object({
    totalStock: z
      .number({ message: "Vui lòng nhập số tồn kho hợp lệ." })
      .int("Số lượng tồn kho phải là số nguyên.")
      .refine((val) => val >= reserved, {
        message: `Tổng tồn kho không thể thấp hơn số lượng đang giữ chỗ (${reserved}).`,
      }),
  });

export interface AdjustStockFormValues {
  totalStock: number;
}
