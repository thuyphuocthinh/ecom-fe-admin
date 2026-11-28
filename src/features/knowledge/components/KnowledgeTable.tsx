import { Icon } from "@/components/common/Icon";
import { Badge, Button, Pagination, Tooltip } from "@/components/ui";
import type { BadgeTone } from "@/components/ui/Badge";
import { Table } from "@/components/ui/table";
import { formatDateTime } from "@/utils/format";
import {
  KNOWLEDGE_AUDIENCE_LABELS,
  KNOWLEDGE_CATEGORY_LABELS,
  KNOWLEDGE_COPY,
  KNOWLEDGE_SOURCE_LABELS,
} from "../constants/knowledge.constants";
import type {
  KnowledgeDocumentSummary,
  KnowledgeSourceType,
} from "../types/knowledge.types";

const SOURCE_TONES: Record<KnowledgeSourceType, BadgeTone> = {
  UPLOAD_PDF: "info",
  UPLOAD_MD: "ok",
  UPLOAD_TEXT: "neutral",
  SEED_MD: "warn",
};

export interface KnowledgeTableProps {
  items: KnowledgeDocumentSummary[];
  page: number;
  limit: number;
  total: number;
  isLoading: boolean;
  hasActiveFilters: boolean;
  canWrite: boolean;
  onPageChange: (nextPage: number) => void;
  onPreview: (doc: KnowledgeDocumentSummary) => void;
  onTogglePublish: (doc: KnowledgeDocumentSummary) => void;
  onReupload: (doc: KnowledgeDocumentSummary) => void;
  onDelete: (doc: KnowledgeDocumentSummary) => void;
}

export function KnowledgeTable({
  items,
  page,
  limit,
  total,
  isLoading,
  hasActiveFilters,
  canWrite,
  onPageChange,
  onPreview,
  onTogglePublish,
  onReupload,
  onDelete,
}: KnowledgeTableProps) {
  return (
    <Table items={items} className="flex-1 flex flex-col justify-between min-h-0">
      <Table.Container className="flex-1 overflow-auto">
        <Table.Header>
          <Table.Head>Tài liệu</Table.Head>
          <Table.Head>Nguồn</Table.Head>
          <Table.Head>Phạm vi AI</Table.Head>
          <Table.Head>Danh mục</Table.Head>
          <Table.Head>Chunks</Table.Head>
          <Table.Head>Trạng thái</Table.Head>
          <Table.Head>Cập nhật</Table.Head>
          <Table.Head className="text-right">Thao tác</Table.Head>
        </Table.Header>

        <Table.Body
          colSpan={8}
          isLoading={isLoading && items.length === 0}
          loadingMessage="Đang tải kho tri thức AI…"
          emptyMessage={
            hasActiveFilters
              ? "Không tìm thấy tài liệu nào khớp bộ lọc."
              : KNOWLEDGE_COPY.EMPTY_DESCRIPTION
          }
        >
          {(doc: KnowledgeDocumentSummary) => (
            <Table.Row
              key={doc.id}
              id={doc.id}
              onClick={() => onPreview(doc)}
              className="cursor-pointer group"
            >
              <Table.Cell className="max-w-[260px]">
                <span className="font-medium text-xs text-[var(--fg)] group-hover:text-[var(--accent)] transition-colors truncate block w-full">
                  {doc.title}
                </span>
                {doc.originalFilename && (
                  <span className="text-[11px] font-mono text-[var(--muted)] truncate block">
                    {doc.originalFilename}
                  </span>
                )}
              </Table.Cell>

              <Table.Cell>
                <Badge tone={SOURCE_TONES[doc.sourceType]}>
                  {KNOWLEDGE_SOURCE_LABELS[doc.sourceType]}
                </Badge>
              </Table.Cell>

              <Table.Cell className="text-xs text-[var(--fg)]">
                {KNOWLEDGE_AUDIENCE_LABELS[doc.audience]}
              </Table.Cell>

              <Table.Cell className="text-xs text-[var(--muted)]">
                {KNOWLEDGE_CATEGORY_LABELS[doc.category]}
              </Table.Cell>

              <Table.Cell>
                <Badge tone="neutral">{doc.chunkCount}</Badge>
              </Table.Cell>

              <Table.Cell onClick={canWrite ? (e) => e.stopPropagation() : undefined}>
                {canWrite ? (
                  <Tooltip
                    content={
                      doc.isPublished
                        ? "Nhấn để ẩn khỏi tìm kiếm AI"
                        : "Nhấn để xuất bản cho AI"
                    }
                    side="top"
                  >
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onTogglePublish(doc)}
                      className="h-7 px-2 text-xs"
                    >
                      <Badge tone={doc.isPublished ? "ok" : "neutral"}>
                        {doc.isPublished ? "Đang xuất bản" : "Đang ẩn"}
                      </Badge>
                    </Button>
                  </Tooltip>
                ) : (
                  <Badge tone={doc.isPublished ? "ok" : "neutral"}>
                    {doc.isPublished ? "Đang xuất bản" : "Đang ẩn"}
                  </Badge>
                )}
              </Table.Cell>

              <Table.Cell className="text-xs text-[var(--muted)] whitespace-nowrap">
                {formatDateTime(doc.updatedAt)}
              </Table.Cell>

              <Table.Cell
                className="text-right whitespace-nowrap"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-end gap-1">
                  <Tooltip content="Xem các chunk đã trích xuất" side="top">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onPreview(doc)}
                    >
                      Xem chunks
                    </Button>
                  </Tooltip>

                  {canWrite && (
                    <>
                      <Tooltip content="Tải lại tệp mới" side="top">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onReupload(doc)}
                          aria-label="Tải lại tệp mới"
                        >
                          <Icon name="rotate-ccw" size={14} />
                        </Button>
                      </Tooltip>
                      <Tooltip content="Xóa tài liệu" side="top">
                        <Button
                          variant="danger-ghost"
                          size="sm"
                          onClick={() => onDelete(doc)}
                          aria-label="Xóa tài liệu"
                        >
                          <Icon name="trash" size={14} />
                        </Button>
                      </Tooltip>
                    </>
                  )}
                </div>
              </Table.Cell>
            </Table.Row>
          )}
        </Table.Body>
      </Table.Container>

      <Pagination
        page={page}
        limit={limit}
        total={total}
        onPageChange={onPageChange}
      />
    </Table>
  );
}
