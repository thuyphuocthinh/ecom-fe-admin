import { z } from "zod";

const hasNumber = (n: number | undefined): n is number =>
  typeof n === "number" && !Number.isNaN(n);

/**
 * The rows of "Thuộc tính" (name and value). A row left completely empty is ignored when saving;
 * a half-filled row, or two rows with the same name, is a mistake shown beside that row.
 */
const attributesSchema = z
  .array(z.object({ name: z.string().trim(), value: z.string().trim() }))
  .superRefine((rows, ctx) => {
    const seen = new Set<string>();
    rows.forEach((row, index) => {
      if (!row.name && !row.value) return;
      if (!row.name) {
        ctx.addIssue({ code: "custom", path: [index, "name"], message: "Nhập tên thuộc tính (ví dụ: Màu sắc)." });
      } else if (!row.value) {
        ctx.addIssue({ code: "custom", path: [index, "value"], message: "Nhập giá trị (ví dụ: Đỏ)." });
      }
      if (row.name) {
        const key = row.name.toLowerCase();
        if (seen.has(key)) {
          ctx.addIssue({ code: "custom", path: [index, "name"], message: "Tên thuộc tính này đã có ở dòng trên." });
        }
        seen.add(key);
      }
    });
  });

const optionalPrice = (message: string, positive: string) =>
  z.number({ message }).positive(positive).or(z.nan()).optional();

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
    images: z.array(z.string().url()).optional(),
    description: z.string().trim().max(2000, "Mô tả tối đa 2000 ký tự.").optional(),
    // Initial SKU (only relevant when creating a new product)
    skuCode: z.string().trim().optional(),
    price: optionalPrice("Giá bán phải là số hợp lệ.", "Giá bán phải lớn hơn 0."),
    compareAtPrice: optionalPrice("Giá gốc phải là số hợp lệ.", "Giá gốc phải lớn hơn 0."),
    firstSkuImageUrl: z.string().trim().url("URL hình ảnh không hợp lệ.").or(z.literal("")).optional(),
    attributes: attributesSchema,
    totalStock: z
      .number({ message: "Tồn kho phải là số hợp lệ." })
      .int("Tồn kho phải là số nguyên.")
      .nonnegative("Tồn kho không được âm.")
      .or(z.nan())
      .optional(),
  })
  .superRefine((data, ctx) => {
    const hasCode = !!data.skuCode;
    const hasPrice = hasNumber(data.price);
    if (hasCode && !hasPrice) {
      ctx.addIssue({
        code: "custom",
        path: ["price"],
        message: "Vui lòng nhập giá bán khi đã nhập mã SKU.",
      });
    }
    if (!hasCode && hasPrice) {
      ctx.addIssue({
        code: "custom",
        path: ["skuCode"],
        message: "Vui lòng nhập mã SKU khi đã nhập giá bán.",
      });
    }
    if (hasNumber(data.price) && hasNumber(data.compareAtPrice) && data.compareAtPrice <= data.price) {
      ctx.addIssue({
        code: "custom",
        path: ["compareAtPrice"],
        message: "Giá gốc phải lớn hơn giá bán (để trống nếu không giảm giá).",
      });
    }
  });

export type ProductFormValues = z.infer<typeof productFormSchema>;
export type ProductFormSchemaData = ProductFormValues;

export const skuFormSchema = z
  .object({
    skuCode: z
      .string()
      .trim()
      .min(1, "Mã SKU không được để trống.")
      .max(100, "Mã SKU tối đa 100 ký tự."),
    price: z
      .number({ message: "Vui lòng nhập giá bán." })
      .positive("Giá bán phải lớn hơn 0."),
    compareAtPrice: optionalPrice("Giá gốc phải là số hợp lệ.", "Giá gốc phải lớn hơn 0."),
    barcode: z.string().trim().max(100, "Mã vạch tối đa 100 ký tự.").optional(),
    imageUrl: z.string().trim().url("URL hình ảnh không hợp lệ.").or(z.literal("")).optional(),
    attributes: attributesSchema,
  })
  .superRefine((data, ctx) => {
    if (hasNumber(data.compareAtPrice) && data.compareAtPrice <= data.price) {
      ctx.addIssue({
        code: "custom",
        path: ["compareAtPrice"],
        message: "Giá gốc phải lớn hơn giá bán (để trống nếu không giảm giá).",
      });
    }
  });

export type SkuFormValues = z.infer<typeof skuFormSchema>;
export type SkuFormSchemaData = SkuFormValues;

/** Changing the price of an existing SKU; an empty crossed-out price removes the discount */
export const skuPriceSchema = z
  .object({
    price: z
      .number({ message: "Vui lòng nhập giá bán." })
      .positive("Giá bán phải lớn hơn 0."),
    compareAtPrice: optionalPrice("Giá gốc phải là số hợp lệ.", "Giá gốc phải lớn hơn 0."),
  })
  .superRefine((data, ctx) => {
    if (hasNumber(data.compareAtPrice) && data.compareAtPrice <= data.price) {
      ctx.addIssue({
        code: "custom",
        path: ["compareAtPrice"],
        message: "Giá gốc phải lớn hơn giá bán (để trống nếu không giảm giá).",
      });
    }
  });

export type SkuPriceFormValues = z.infer<typeof skuPriceSchema>;
