import { z } from "zod";

export const categoryFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Tên danh mục không được để trống.")
    .max(100, "Tên danh mục tối đa 100 ký tự."),
  parentId: z.string().nullable().optional(),
});

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;

export const moveCategorySchema = z.object({
  parentId: z.string().nullable().optional(),
});

export type MoveCategoryValues = z.infer<typeof moveCategorySchema>;
