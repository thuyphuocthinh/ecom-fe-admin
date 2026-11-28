import { Badge, Button, Drawer } from "@/components/ui";
import { formatBytes, formatDateTime } from "@/utils/format";
import {
  KNOWLEDGE_AUDIENCE_LABELS,
  KNOWLEDGE_CATEGORY_LABELS,
  KNOWLEDGE_SOURCE_LABELS,
} from "../constants/knowledge.constants";
import { useKnowledgeDetailQuery } from "../hooks/useKnowledgeQueries";

export interface KnowledgeChunkDrawerProps {
  documentId: string | null;
  onClose: () => void;
}

export function KnowledgeChunkDrawer({
  documentId,
  onClose,
}: KnowledgeChunkDrawerProps) {
  const { data, isLoading, isError, refetch } =
    useKnowledgeDetailQuery(documentId);

  return (
    <Drawer
      isOpen={Boolean(documentId)}
      onClose={onClose}
      size="lg"
      title={data?.title ?? "Chi tiết phân đoạn tri thức"}
      subtitle={
        data
          ? `${KNOWLEDGE_AUDIENCE_LABELS[data.audience]} • ${KNOWLEDGE_CATEGORY_LABELS[data.category]}`
          : "Đang tải nội dung đã trích xuất…"
      }
      badge={
        data ? (
          <Badge tone={data.isPublished ? "ok" : "neutral"}>
            {data.isPublished ? "Đang xuất bản" : "Đang ẩn"}
          </Badge>
        ) : undefined
      }
      footer={
        <div className="flex justify-end">
          <Button variant="secondary" onClick={onClose}>
            Đóng
          </Button>
        </div>
      }
    >
      {isLoading && (
        <div className="space-y-3" data-testid="chunk-drawer-loading">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-24 rounded-lg bg-[var(--subtle)] animate-pulse"
            />
          ))}
        </div>
      )}

      {isError && (
        <div className="rounded-lg border border-[var(--bad)]/30 bg-[var(--bad-bg)] p-4 text-center space-y-2">
          <p className="text-sm text-[var(--bad)]">
            Không tải được chi tiết phân đoạn tri thức.
          </p>
          <Button variant="secondary" size="sm" onClick={() => refetch()}>
            Thử lại
          </Button>
        </div>
      )}

      {!isLoading && !isError && data && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2 rounded-lg border border-[var(--line)] bg-[var(--subtle)]/40 p-3 text-xs">
            <div>
              <span className="text-[var(--muted)]">Nguồn: </span>
              <span className="font-medium text-[var(--fg)]">
                {KNOWLEDGE_SOURCE_LABELS[data.sourceType]}
              </span>
            </div>
            <div>
              <span className="text-[var(--muted)]">Số phân đoạn: </span>
              <span className="font-medium text-[var(--fg)]">
                {data.chunkCount} chunks
              </span>
            </div>
            {data.originalFilename && (
              <div className="col-span-2 truncate">
                <span className="text-[var(--muted)]">Tệp gốc: </span>
                <span className="font-mono text-[var(--fg)]">
                  {data.originalFilename}
                  {data.fileSizeBytes
                    ? ` (${formatBytes(data.fileSizeBytes)})`
                    : ""}
                </span>
              </div>
            )}
            <div className="col-span-2">
              <span className="text-[var(--muted)]">Cập nhật: </span>
              <span className="text-[var(--fg)]">
                {formatDateTime(data.updatedAt)}
              </span>
            </div>
          </div>

          {data.chunks.length === 0 ? (
            <div className="rounded-lg border border-[var(--line)] p-6 text-center text-xs text-[var(--muted)]">
              Tài liệu hiện chưa có phân đoạn nội dung nào.
            </div>
          ) : (
            <div className="space-y-3">
              {data.chunks.map((chunk) => (
                <article
                  key={chunk.id}
                  className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold text-[var(--fg)]">
                      {chunk.heading}
                    </h3>
                    <span className="text-[11px] font-mono text-[var(--muted)] shrink-0">
                      #{chunk.chunkIndex + 1}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--fg)]/90 whitespace-pre-wrap">
                    {chunk.content}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </Drawer>
  );
}
