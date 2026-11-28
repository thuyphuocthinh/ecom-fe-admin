import { api, toPagedList, type PagedList } from "@/libs/api";
import type {
  KnowledgeDocumentDetail,
  KnowledgeDocumentSummary,
  ListKnowledgeDocsParams,
  UpdateKnowledgeDocPayload,
  UploadKnowledgeDocPayload,
} from "../types/knowledge.types";

function toUploadFormData(payload: UploadKnowledgeDocPayload): FormData {
  const formData = new FormData();
  formData.append("file", payload.file);
  formData.append("title", payload.title.trim());
  formData.append("audience", payload.audience);
  formData.append("category", payload.category);
  formData.append("isPublished", String(payload.isPublished));
  return formData;
}

/**
 * Pure Knowledge Base API Service:
 * Strictly encapsulates HTTP calls to backend admin knowledge endpoints.
 * Errors propagate to `@/libs/api` + `ToastHost` automatically.
 */
export const knowledgeService = {
  async listDocuments(
    params: ListKnowledgeDocsParams = {},
  ): Promise<PagedList<KnowledgeDocumentSummary>> {
    const res = await api.get("/admin/knowledge-docs", {
      query: {
        search: params.search?.trim() || undefined,
        audience: params.audience || undefined,
        category: params.category || undefined,
        sourceType: params.sourceType || undefined,
        isPublished: params.isPublished,
        page: params.page,
        limit: params.limit,
      },
    });
    return toPagedList(res, params);
  },

  async getDocumentDetail(id: string): Promise<KnowledgeDocumentDetail> {
    const res = await api.get("/admin/knowledge-docs/{id}", {
      params: { id },
    });
    return res.data;
  },

  async uploadDocument(
    payload: UploadKnowledgeDocPayload,
  ): Promise<KnowledgeDocumentDetail> {
    const res = await api.post("/admin/knowledge-docs/upload", {
      body: toUploadFormData(payload),
    });
    return res.data;
  },

  async reuploadDocument(
    id: string,
    file: File,
    title?: string,
  ): Promise<KnowledgeDocumentSummary> {
    const formData = new FormData();
    formData.append("file", file);
    if (title?.trim()) formData.append("title", title.trim());

    const res = await api.post("/admin/knowledge-docs/{id}/reupload", {
      params: { id },
      body: formData,
    });
    return res.data;
  },

  async updateDocument(
    id: string,
    payload: UpdateKnowledgeDocPayload,
  ): Promise<KnowledgeDocumentSummary> {
    const res = await api.patch("/admin/knowledge-docs/{id}", {
      params: { id },
      body: payload,
    });
    return res.data;
  },

  async deleteDocument(id: string): Promise<{ deleted: boolean; id: string }> {
    const res = await api.delete("/admin/knowledge-docs/{id}", {
      params: { id },
    });
    return res.data;
  },
};
