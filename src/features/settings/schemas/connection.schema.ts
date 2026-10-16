import { z } from "zod";

export const connectionConfigSchema = z
  .object({
    useMock: z.boolean(),
    baseUrl: z.string().trim(),
    token: z.string().trim(),
  })
  .superRefine((data, ctx) => {
    if (!data.useMock) {
      if (!data.baseUrl) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["baseUrl"],
          message: "Vui lòng nhập địa chỉ máy chủ khi tắt chế độ dữ liệu mẫu.",
        });
      } else {
        try {
          const parsed = new URL(data.baseUrl);
          if (!parsed.protocol.startsWith("http")) {
            throw new Error();
          }
        } catch {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["baseUrl"],
            message: "Địa chỉ máy chủ không hợp lệ (ví dụ: http://localhost:3000).",
          });
        }
      }
    }
  });

export type ConnectionConfigFormValues = z.infer<typeof connectionConfigSchema>;
