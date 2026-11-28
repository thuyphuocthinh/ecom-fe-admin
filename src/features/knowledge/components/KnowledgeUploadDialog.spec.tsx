import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  KNOWLEDGE_COPY,
  KNOWLEDGE_MAX_FILE_BYTES,
} from "../constants/knowledge.constants";
import type { KnowledgeDocumentSummary } from "../types/knowledge.types";
import { KnowledgeUploadDialog } from "./KnowledgeUploadDialog";

function makeFile(name: string, size: number, type = "application/pdf"): File {
  const file = new File(["hello"], name, { type });
  Object.defineProperty(file, "size", { value: size });
  return file;
}

const REUPLOAD_TARGET: KnowledgeDocumentSummary = {
  id: "doc-1",
  slug: "chinh-sach-doi-tra",
  title: "Chính sách đổi trả 7 ngày",
  audience: "STOREFRONT",
  category: "POLICY",
  sourceType: "UPLOAD_PDF",
  sourcePath: null,
  originalFilename: "doi-tra-v1.pdf",
  mimeType: "application/pdf",
  fileSizeBytes: 2048,
  chunkCount: 4,
  uploadedById: "user-1",
  isPublished: true,
  createdAt: "2026-11-28T08:00:00.000Z",
  updatedAt: "2026-11-28T08:00:00.000Z",
};

describe("KnowledgeUploadDialog", () => {
  it("validate title ngay khi onChange bằng Zod schema và chặn submit khi thiếu dữ liệu", async () => {
    const onUpload = vi.fn();
    render(
      <KnowledgeUploadDialog
        isOpen
        reuploadTarget={null}
        isPending={false}
        onClose={vi.fn()}
        onUpload={onUpload}
        onReupload={vi.fn()}
      />,
    );

    const titleInput = screen.getByPlaceholderText(/Chính sách đổi trả/);
    fireEvent.change(titleInput, { target: { value: "a" } });

    await waitFor(() => {
      expect(
        screen.getByText("Tiêu đề cần tối thiểu 2 ký tự."),
      ).toBeInTheDocument();
    });

    fireEvent.change(titleInput, { target: { value: "Chính sách mới" } });
    await waitFor(() => {
      expect(
        screen.queryByText("Tiêu đề cần tối thiểu 2 ký tự."),
      ).not.toBeInTheDocument();
    });

    fireEvent.change(titleInput, { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Lưu & Tách chunk" }));

    await waitFor(() => {
      expect(
        screen.getByText("Vui lòng chọn tệp tài liệu (.pdf, .md hoặc .txt)."),
      ).toBeInTheDocument();
      expect(
        screen.getByText("Tiêu đề cần tối thiểu 2 ký tự."),
      ).toBeInTheDocument();
    });
    expect(onUpload).not.toHaveBeenCalled();
  });

  it("báo lỗi client-side khi file sai định dạng hoặc vượt quá 10MB", () => {
    const onUpload = vi.fn();
    render(
      <KnowledgeUploadDialog
        isOpen
        reuploadTarget={null}
        isPending={false}
        onClose={vi.fn()}
        onUpload={onUpload}
        onReupload={vi.fn()}
      />,
    );

    const input = screen.getByTestId("knowledge-file-input") as HTMLInputElement;

    fireEvent.change(input, {
      target: { files: [makeFile("virus.exe", 512)] },
    });
    expect(
      screen.getByText(KNOWLEDGE_COPY.INVALID_EXTENSION_ERROR),
    ).toBeInTheDocument();

    fireEvent.change(input, {
      target: { files: [makeFile("huge.pdf", KNOWLEDGE_MAX_FILE_BYTES + 1)] },
    });
    expect(
      screen.getByText(KNOWLEDGE_COPY.FILE_TOO_LARGE_ERROR),
    ).toBeInTheDocument();
    expect(onUpload).not.toHaveBeenCalled();
  });

  it("tự gợi ý title từ tên file và gọi onUpload với đúng metadata", async () => {
    const onUpload = vi.fn();
    render(
      <KnowledgeUploadDialog
        isOpen
        reuploadTarget={null}
        isPending={false}
        onClose={vi.fn()}
        onUpload={onUpload}
        onReupload={vi.fn()}
      />,
    );

    const validFile = makeFile("chinh-sach_ghn.pdf", 1024);
    const input = screen.getByTestId("knowledge-file-input") as HTMLInputElement;
    fireEvent.change(input, { target: { files: [validFile] } });

    const titleInput = screen.getByPlaceholderText(
      /Chính sách đổi trả/,
    ) as HTMLInputElement;
    expect(titleInput.value).toBe("chinh sach ghn");

    fireEvent.change(screen.getByDisplayValue("Khách hàng (Storefront)"), {
      target: { value: "ADMIN_OPS" },
    });
    fireEvent.change(screen.getByDisplayValue("Chính sách & Đổi trả"), {
      target: { value: "OPS_SOP" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Lưu & Tách chunk" }));

    await waitFor(() => {
      expect(onUpload).toHaveBeenCalledWith({
        file: validFile,
        title: "chinh sach ghn",
        audience: "ADMIN_OPS",
        category: "OPS_SOP",
        isPublished: true,
      });
    });
  });

  it("chế độ re-upload ẩn các select phạm vi/danh mục và gọi onReupload", async () => {
    const onReupload = vi.fn();
    render(
      <KnowledgeUploadDialog
        isOpen
        reuploadTarget={REUPLOAD_TARGET}
        isPending={false}
        onClose={vi.fn()}
        onUpload={vi.fn()}
        onReupload={onReupload}
      />,
    );

    expect(screen.getByText("Tải lại tệp tài liệu")).toBeInTheDocument();
    expect(
      screen.queryByText("Xuất bản ngay cho trợ lý AI tìm kiếm"),
    ).not.toBeInTheDocument();

    const newFile = makeFile("doi-tra-v2.md", 256, "text/markdown");
    fireEvent.change(screen.getByTestId("knowledge-file-input"), {
      target: { files: [newFile] },
    });
    fireEvent.click(screen.getByRole("button", { name: "Cập nhật tệp" }));

    await waitFor(() => {
      expect(onReupload).toHaveBeenCalledWith(
        "doc-1",
        newFile,
        "Chính sách đổi trả 7 ngày",
      );
    });
  });

  it("vô hiệu hóa các nút thao tác khi isPending = true", () => {
    render(
      <KnowledgeUploadDialog
        isOpen
        reuploadTarget={null}
        isPending
        onClose={vi.fn()}
        onUpload={vi.fn()}
        onReupload={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: "Hủy bỏ" })).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Lưu & Tách chunk" }),
    ).toBeDisabled();
  });
});
