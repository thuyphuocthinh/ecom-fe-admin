import { describe, it, expect, vi, beforeEach } from "vitest";
import { api } from "@/libs/api";
import { userMessageFor } from "@/libs/api/error-messages";
import { knowledgeService } from "./knowledge.service";

describe("knowledgeService", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("fetches paginated documents with trimmed search filter", async () => {
    const getSpy = vi.spyOn(api, "get").mockResolvedValue({
      data: [],
      meta: { page: 1, limit: 20, total: 0, totalPages: 1, hasMore: false },
      replayed: false,
    });

    const result = await knowledgeService.listDocuments({
      search: "  đổi trả  ",
      audience: "STOREFRONT",
      isPublished: false,
      page: 1,
      limit: 20,
    });

    expect(getSpy).toHaveBeenCalledWith("/admin/knowledge-docs", {
      query: {
        search: "đổi trả",
        audience: "STOREFRONT",
        category: undefined,
        sourceType: undefined,
        isPublished: false,
        page: 1,
        limit: 20,
      },
    });
    expect(result.items).toEqual([]);
  });

  it("sends FormData payload on upload and reupload", async () => {
    const postSpy = vi.spyOn(api, "post").mockResolvedValue({
      data: { id: "kdoc_1", title: "Đổi trả", chunkCount: 2 },
      replayed: false,
    } as never);

    const file = new File(["%PDF-1.7"], "policy.pdf", {
      type: "application/pdf",
    });
    await knowledgeService.uploadDocument({
      file,
      title: "  Chính sách đổi trả  ",
      audience: "STOREFRONT",
      category: "POLICY",
      isPublished: false,
    });

    const [, uploadOptions] = postSpy.mock.calls[0];
    const formData = (uploadOptions as { body: FormData }).body;
    expect(formData).toBeInstanceOf(FormData);
    expect(formData.get("title")).toBe("Chính sách đổi trả");
    expect(formData.get("isPublished")).toBe("false");

    await knowledgeService.reuploadDocument("kdoc_1", file, "Bản mới");
    expect(postSpy).toHaveBeenLastCalledWith(
      "/admin/knowledge-docs/{id}/reupload",
      {
        params: { id: "kdoc_1" },
        body: expect.any(FormData),
      },
    );
  });

  it("maps AI-009, AI-010, AI-011 and HTTP 413 in centralized error-messages", () => {
    expect(userMessageFor({ status: 422, code: "AI-010" })).toContain(
      "scan ảnh",
    );
    expect(userMessageFor({ status: 400, code: "AI-009" })).toContain(
      ".pdf, .md, .txt",
    );
    expect(userMessageFor({ status: 404, code: "AI-011" })).toContain(
      "Không tìm thấy",
    );
    expect(userMessageFor({ status: 413, code: "HTTP_413" })).toContain(
      "10 MB",
    );
  });
});
