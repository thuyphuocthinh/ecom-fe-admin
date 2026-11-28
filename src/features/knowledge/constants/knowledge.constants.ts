import type {
  KnowledgeAudience,
  KnowledgeCategory,
  KnowledgeSourceType,
} from "../types/knowledge.types";

export const KNOWLEDGE_MAX_FILE_BYTES = 10 * 1024 * 1024;
export const KNOWLEDGE_ALLOWED_EXTENSIONS = [
  ".pdf",
  ".md",
  ".markdown",
  ".txt",
] as const;
export const KNOWLEDGE_FILE_ACCEPT = ".pdf,.md,.markdown,.txt";

export const KNOWLEDGE_AUDIENCE_LABELS: Record<KnowledgeAudience, string> = {
  STOREFRONT: "Khách hàng (Storefront)",
  ADMIN_OPS: "Nội bộ (Admin Ops)",
  ALL: "Tất cả (Chung)",
};

export const KNOWLEDGE_CATEGORY_LABELS: Record<KnowledgeCategory, string> = {
  POLICY: "Chính sách & Đổi trả",
  SHIPPING: "Vận chuyển & GHN",
  PAYMENT: "Thanh toán & Voucher",
  SIZE_GUIDE: "Bảng chọn size",
  OPS_SOP: "Quy trình vận hành (SOP)",
  SYSTEM_GUIDE: "Hướng dẫn hệ thống",
};

export const KNOWLEDGE_SOURCE_LABELS: Record<KnowledgeSourceType, string> = {
  UPLOAD_PDF: "PDF",
  UPLOAD_MD: "Markdown",
  UPLOAD_TEXT: "Text",
  SEED_MD: "Seed MD",
};

export const KNOWLEDGE_COPY = {
  PAGE_TITLE: "Tri thức AI (RAG)",
  PAGE_SUBTITLE:
    "Quản lý tài liệu chính sách, bảng size và quy trình vận hành cho trợ lý AI.",
  UPLOAD_CTA: "Tải tài liệu lên",
  EMPTY_TITLE: "Chưa có tài liệu tri thức nào",
  EMPTY_DESCRIPTION:
    "Tải lên file PDF, Markdown hoặc TXT để trợ lý AI trả lời đúng chính sách của shop.",
  FILE_TOO_LARGE_ERROR: "Tệp vượt quá dung lượng tối đa 10MB.",
  INVALID_EXTENSION_ERROR: "Chỉ hỗ trợ định dạng tệp .pdf, .md hoặc .txt.",
  SCANNED_PDF_ERROR:
    "Không trích xuất được chữ từ PDF (có thể là bản scan ảnh). Vui lòng dùng PDF có text layer hoặc file .md/.txt.",
} as const;
