import { z } from "zod";

export const productFormSchema = z.object({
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
  // Initial SKU (only for new product)
  skuCode: z.string().trim().optional(),
  price: z.number().nonnegative("Giá bán không được âm.").optional(),
  compareAtPrice: z.number().nonnegative("Giá gốc không được âm.").optional(),
  totalStock: z.number().int().nonnegative("Tồn kho không được âm.").optional(),
});

export type ProductFormSchemaData = z.infer<typeof productFormSchema>;

export const skuFormSchema = z.object({
  skuCode: z
    .string()
    .trim()
    .min(1, "Mã SKU không được để trống.")
    .max(50, "Mã SKU tối đa 50 ký tự."),
  price: z.number().positive("Giá bán phải lớn hơn 0."),
  compareAtPrice: z.number().positive("Giá gốc phải lớn hơn 0.").optional(),
  barcode: z.string().trim().max(50, "Mã vạch tối đa 50 ký tự.").optional(),
});

export type SkuFormSchemaData = z.infer<typeof skuFormSchema>;
