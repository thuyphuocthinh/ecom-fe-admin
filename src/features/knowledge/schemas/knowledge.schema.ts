import { z } from "zod";

export const knowledgeUploadSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Tiêu đề cần tối thiểu 2 ký tự.")
    .max(200, "Tiêu đề tối đa 200 ký tự."),
  audience: z.enum(["STOREFRONT", "ADMIN_OPS", "ALL"]),
  category: z.enum([
    "POLICY",
    "SHIPPING",
    "PAYMENT",
    "SIZE_GUIDE",
    "OPS_SOP",
    "SYSTEM_GUIDE",
  ]),
  isPublished: z.boolean(),
});

export type KnowledgeUploadFormValues = z.infer<typeof knowledgeUploadSchema>;
