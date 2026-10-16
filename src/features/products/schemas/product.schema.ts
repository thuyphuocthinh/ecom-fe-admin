import { z } from "zod";

export const productFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Tên sản phẩm không được để trống.")
      .max(255, "Tên sản phẩm tối đa 255 ký tự."),
    categoryId: z.string().min(1, "Vui lòng chọn danh mục cho sản phẩm."),
    thumbnail: z
      .string()
      .trim()
      .url("URL hình ảnh không hợp lệ.")
      .or(z.literal(""))
      .optional(),
    description: z.string().trim().max(2000, "Mô tả tối đa 2000 ký tự.").optional(),
    // Initial SKU (only relevant when creating a new product)
    skuCode: z.string().trim().optional(),
    price: z
      .number({ message: "Giá bán phải là số hợp lệ." })
      .positive("Giá bán phải lớn hơn 0.")
      .or(z.nan())
      .optional(),
    compareAtPrice: z
      .number({ message: "Giá gốc phải là số hợp lệ." })
      .positive("Giá gốc phải lớn hơn 0.")
      .or(z.nan())
      .optional(),
    totalStock: z
      .number({ message: "Tồn kho phải là số hợp lệ." })
      .int("Tồn kho phải là số nguyên.")
      .nonnegative("Tồn kho không được âm.")
      .or(z.nan())
      .optional(),
  })
  .superRefine((data, ctx) => {
    const hasCode = !!data.skuCode;
    const hasPrice = typeof data.price === "number" && !Number.isNaN(data.price);

    if (hasCode && !hasPrice) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["price"],
        message: "Vui lòng nhập giá bán khi đã nhập mã SKU.",
      });
    }

    if (!hasCode && hasPrice) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["skuCode"],
        message: "Vui lòng nhập mã SKU khi đã nhập giá bán.",
      });
    }
  });

export type ProductFormValues = z.infer<typeof productFormSchema>;
export type ProductFormSchemaData = ProductFormValues;

export const skuFormSchema = z.object({
  skuCode: z
    .string()
    .trim()
    .min(1, "Mã SKU không được để trống.")
    .max(50, "Mã SKU tối đa 50 ký tự."),
  price: z
    .number({ message: "Vui lòng nhập giá bán." })
    .positive("Giá bán phải lớn hơn 0."),
  compareAtPrice: z
    .number({ message: "Giá gốc phải là số hợp lệ." })
    .positive("Giá gốc phải lớn hơn 0.")
    .or(z.nan())
    .optional(),
  barcode: z.string().trim().max(50, "Mã vạch tối đa 50 ký tự.").optional(),
});

export type SkuFormValues = z.infer<typeof skuFormSchema>;
export type SkuFormSchemaData = SkuFormValues;
