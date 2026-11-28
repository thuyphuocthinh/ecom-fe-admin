export type KnowledgeAudience = "STOREFRONT" | "ADMIN_OPS" | "ALL";

export type KnowledgeCategory =
  | "POLICY"
  | "SHIPPING"
  | "PAYMENT"
  | "SIZE_GUIDE"
  | "OPS_SOP"
  | "SYSTEM_GUIDE";

export type KnowledgeSourceType =
  | "SEED_MD"
  | "UPLOAD_PDF"
  | "UPLOAD_MD"
  | "UPLOAD_TEXT";

export interface KnowledgeDocumentSummary {
  id: string;
  slug: string;
  title: string;
  audience: KnowledgeAudience;
  category: KnowledgeCategory;
  sourceType: KnowledgeSourceType;
  sourcePath: string | null;
  originalFilename: string | null;
  mimeType: string | null;
  fileSizeBytes: number | null;
  chunkCount: number;
  uploadedById: string | null;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface KnowledgeChunkView {
  id: string;
  chunkIndex: number;
  heading: string;
  content: string;
}

export interface KnowledgeDocumentDetail extends KnowledgeDocumentSummary {
  chunks: KnowledgeChunkView[];
}

export interface ListKnowledgeDocsParams {
  search?: string;
  audience?: KnowledgeAudience;
  category?: KnowledgeCategory;
  sourceType?: KnowledgeSourceType;
  isPublished?: boolean;
  page?: number;
  limit?: number;
}

export interface UploadKnowledgeDocPayload {
  file: File;
  title: string;
  audience: KnowledgeAudience;
  category: KnowledgeCategory;
  isPublished: boolean;
}

export interface UpdateKnowledgeDocPayload {
  title?: string;
  audience?: KnowledgeAudience;
  category?: KnowledgeCategory;
  isPublished?: boolean;
}
