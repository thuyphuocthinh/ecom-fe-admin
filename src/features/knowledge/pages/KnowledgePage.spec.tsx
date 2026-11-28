import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PERMISSIONS } from "@/constants/permissions";
import * as UsePermissionModule from "@/hooks/usePermission";
import { pagedOf } from "@/test-utils/paged";
import { knowledgeService } from "../services/knowledge.service";
import type {
  KnowledgeDocumentDetail,
  KnowledgeDocumentSummary,
} from "../types/knowledge.types";
import { KnowledgePage } from "./KnowledgePage";

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <KnowledgePage />
    </QueryClientProvider>,
  );
}

const DOC_PDF: KnowledgeDocumentSummary = {
  id: "doc-pdf",
  slug: "chinh-sach-doi-tra",
  title: "Chính sách đổi trả 7 ngày",
  audience: "STOREFRONT",
  category: "POLICY",
  sourceType: "UPLOAD_PDF",
  sourcePath: null,
  originalFilename: "doi-tra.pdf",
  mimeType: "application/pdf",
  fileSizeBytes: 120_000,
  chunkCount: 5,
  uploadedById: "admin-1",
  isPublished: true,
  createdAt: "2026-11-28T08:00:00.000Z",
  updatedAt: "2026-11-28T08:00:00.000Z",
};

const DOC_SEED: KnowledgeDocumentSummary = {
  id: "doc-seed",
  slug: "sop-dong-goi-ghn",
  title: "Quy trình đóng gói GHN",
  audience: "ADMIN_OPS",
  category: "OPS_SOP",
  sourceType: "SEED_MD",
  sourcePath: "seed/sop-ghn.md",
  originalFilename: null,
  mimeType: "text/markdown",
  fileSizeBytes: 4500,
  chunkCount: 2,
  uploadedById: null,
  isPublished: false,
  createdAt: "2026-11-27T08:00:00.000Z",
  updatedAt: "2026-11-27T08:00:00.000Z",
};

const DOC_DETAIL: KnowledgeDocumentDetail = {
  ...DOC_PDF,
  chunks: [
    {
      id: "chunk-1",
      chunkIndex: 0,
      heading: "Điều kiện đổi trả",
      content: "Khách được đổi trả trong vòng 7 ngày kể từ khi nhận hàng.",
    },
  ],
};

function mockPermissions(perms: string[]) {
  vi.spyOn(UsePermissionModule, "usePermission").mockReturnValue({
    hasPermission: (target) =>
      Array.isArray(target)
        ? target.some((p) => perms.includes(p))
        : perms.includes(target),
    hasAllPermissions: (list) => list.every((p) => perms.includes(p)),
    isSuperAdmin: false,
    roles: [],
    permissions: perms,
  });
}

describe("KnowledgePage Integration", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    mockPermissions([PERMISSIONS.knowledge.read, PERMISSIONS.knowledge.write]);
  });

  it("hiển thị Loading rồi Success với bảng tài liệu và lọc danh sách", async () => {
    const listSpy = vi
      .spyOn(knowledgeService, "listDocuments")
      .mockResolvedValue(pagedOf([DOC_PDF, DOC_SEED]));

    renderPage();
    expect(screen.getByText("Đang tải kho tri thức AI…")).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("Chính sách đổi trả 7 ngày")).toBeInTheDocument();
    });
    expect(screen.getByText("Quy trình đóng gói GHN")).toBeInTheDocument();
    expect(screen.getByText("doi-tra.pdf")).toBeInTheDocument();
    expect(screen.getByText("Seed MD")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Lọc theo phạm vi"), {
      target: { value: "ADMIN_OPS" },
    });

    await waitFor(() => {
      expect(listSpy).toHaveBeenLastCalledWith(
        expect.objectContaining({ audience: "ADMIN_OPS", page: 1 }),
      );
    });

    fireEvent.click(screen.getByTitle("Xóa bộ lọc"));
    await waitFor(() => {
      expect(listSpy).toHaveBeenLastCalledWith(
        expect.objectContaining({ audience: undefined, page: 1 }),
      );
    });
  });

  it("hiển thị Error state kèm nút Thử lại và Empty state khi không có dữ liệu", async () => {
    const listSpy = vi
      .spyOn(knowledgeService, "listDocuments")
      .mockRejectedValueOnce(new Error("Network error"))
      .mockResolvedValueOnce(pagedOf([]));

    renderPage();

    await waitFor(() => {
      expect(
        screen.getByText("Không thể tải danh sách tài liệu tri thức."),
      ).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "Thử lại" }));

    await waitFor(() => {
      expect(listSpy).toHaveBeenCalledTimes(2);
      expect(
        screen.getByText(/Tải lên file PDF, Markdown hoặc TXT/),
      ).toBeInTheDocument();
    });
  });

  it("mở KnowledgeChunkDrawer để xem trước chunks và hỗ trợ retry khi lỗi", async () => {
    vi.spyOn(knowledgeService, "listDocuments").mockResolvedValue(
      pagedOf([DOC_PDF]),
    );
    const detailSpy = vi
      .spyOn(knowledgeService, "getDocumentDetail")
      .mockRejectedValueOnce(new Error("Fail"))
      .mockResolvedValueOnce(DOC_DETAIL);

    renderPage();

    await waitFor(() => {
      expect(screen.getByText("Chính sách đổi trả 7 ngày")).toBeInTheDocument();
    });

    const row = screen.getByText("Chính sách đổi trả 7 ngày").closest("tr");
    expect(row).toHaveClass("cursor-pointer");
    fireEvent.click(row!);

    await waitFor(() => {
      expect(
        screen.getByText("Không tải được chi tiết phân đoạn tri thức."),
      ).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "Thử lại" }));

    await waitFor(() => {
      expect(detailSpy).toHaveBeenCalledTimes(2);
      expect(screen.getByText("Điều kiện đổi trả")).toBeInTheDocument();
      expect(screen.getByText("#1")).toBeInTheDocument();
    });
  });

  it("thực hiện toggle xuất bản và xóa tài liệu qua ConfirmDialog khi có quyền write", async () => {
    vi.spyOn(knowledgeService, "listDocuments").mockResolvedValue(
      pagedOf([DOC_PDF]),
    );
    const updateSpy = vi
      .spyOn(knowledgeService, "updateDocument")
      .mockResolvedValue({ ...DOC_PDF, isPublished: false });
    const deleteSpy = vi
      .spyOn(knowledgeService, "deleteDocument")
      .mockResolvedValue({ deleted: true, id: "doc-pdf" });

    renderPage();

    await waitFor(() => {
      expect(screen.getByText("Chính sách đổi trả 7 ngày")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "Đang xuất bản" }));
    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalledWith("doc-pdf", {
        isPublished: false,
      });
    });

    const reuploadBtn = screen.getByRole("button", { name: "Tải lại tệp mới" });
    const deleteBtn = screen.getByRole("button", { name: "Xóa tài liệu" });
    expect(reuploadBtn).not.toHaveAttribute("title");
    expect(deleteBtn).not.toHaveAttribute("title");

    fireEvent.click(deleteBtn);
    expect(screen.getByText("Xóa tài liệu tri thức")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Xóa vĩnh viễn" }));
    await waitFor(() => {
      expect(deleteSpy).toHaveBeenCalledWith("doc-pdf");
    });
  });

  it("ẩn toàn bộ nút ghi khi user chỉ có quyền knowledge:read", async () => {
    mockPermissions([PERMISSIONS.knowledge.read]);
    vi.spyOn(knowledgeService, "listDocuments").mockResolvedValue(
      pagedOf([DOC_PDF]),
    );

    renderPage();

    await waitFor(() => {
      expect(screen.getByText("Chính sách đổi trả 7 ngày")).toBeInTheDocument();
    });

    expect(
      screen.queryByRole("button", { name: /Tải tài liệu lên/ }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Đang xuất bản" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Tải lại tệp mới" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Xóa tài liệu" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Xem chunks" }),
    ).toBeInTheDocument();
  });
});
