import { api } from "@/libs/api";

export type ImageUploadFolder = "ai-chat" | "support-tickets";

export interface UploadedImageDto {
  url: string;
  mimeType: string;
  sizeBytes: number;
}

export const uploadService = {
  async uploadImage(
    file: File,
    folder: ImageUploadFolder,
    options?: { silent?: boolean },
  ): Promise<UploadedImageDto> {
    const formData = new FormData();
    formData.append("file", file);
    const res = await api.post("/uploads/images", {
      query: { folder },
      body: formData,
      silent: options?.silent,
    });
    return res.data;
  },
};
