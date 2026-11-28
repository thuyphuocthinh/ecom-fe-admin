import { useState } from "react";
import { Icon } from "@/components/common/Icon";
import { Button, ConfirmDialog } from "@/components/ui";
import { PERMISSIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { KnowledgeChunkDrawer } from "../components/KnowledgeChunkDrawer";
import { KnowledgeFilterBar } from "../components/KnowledgeFilterBar";
import { KnowledgeTable } from "../components/KnowledgeTable";
import { KnowledgeUploadDialog } from "../components/KnowledgeUploadDialog";
import { KNOWLEDGE_COPY } from "../constants/knowledge.constants";
import { useKnowledgeMutations } from "../hooks/useKnowledgeMutations";
import { useKnowledgeListQuery } from "../hooks/useKnowledgeQueries";
import type {
  KnowledgeAudience,
  KnowledgeCategory,
  KnowledgeDocumentSummary,
} from "../types/knowledge.types";

const PAGE_LIMIT = 10;

export function KnowledgePage() {
  const { hasPermission } = usePermission();
  const canWrite = hasPermission(PERMISSIONS.knowledge.write);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [audience, setAudience] = useState<KnowledgeAudience | "">("");
  const [category, setCategory] = useState<KnowledgeCategory | "">("");
  const [publishFilter, setPublishFilter] = useState<"" | "true" | "false">("");

  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [reuploadTarget, setReuploadTarget] =
    useState<KnowledgeDocumentSummary | null>(null);
  const [previewDocId, setPreviewDocId] = useState<string | null>(null);
  const [deletingDoc, setDeletingDoc] =
    useState<KnowledgeDocumentSummary | null>(null);

  const isPublished =
    publishFilter === "" ? undefined : publishFilter === "true";

  const { data, isLoading, isError, refetch } = useKnowledgeListQuery({
    search: search || undefined,
    audience: audience || undefined,
    category: category || undefined,
    isPublished,
    page,
    limit: PAGE_LIMIT,
  });

  const { uploadDoc, reuploadDoc, updateDoc, deleteDoc } =
    useKnowledgeMutations();

  const hasActiveFilters = Boolean(
    search || audience || category || publishFilter,
  );

  const resetFilters = () => {
    setSearch("");
    setAudience("");
    setCategory("");
    setPublishFilter("");
    setPage(1);
  };

  return (
    <div className="flex-1 flex flex-col space-y-4 min-h-0">
      <div className="shrink-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[var(--fg)] tracking-tight">
            {KNOWLEDGE_COPY.PAGE_TITLE}
          </h1>
          <p className="text-xs text-[var(--muted)] mt-1">
            {KNOWLEDGE_COPY.PAGE_SUBTITLE}
          </p>
        </div>

        {canWrite && (
          <Button
            variant="primary"
            onClick={() => {
              setReuploadTarget(null);
              setIsUploadOpen(true);
            }}
            className="flex items-center gap-1.5 shadow-sm"
          >
            <Icon name="plus" size={16} />
            <span>{KNOWLEDGE_COPY.UPLOAD_CTA}</span>
          </Button>
        )}
      </div>

      <KnowledgeFilterBar
        search={search}
        audience={audience}
        category={category}
        publishFilter={publishFilter}
        onSearchChange={(next) => {
          setSearch(next);
          setPage(1);
        }}
        onAudienceChange={(next) => {
          setAudience(next);
          setPage(1);
        }}
        onCategoryChange={(next) => {
          setCategory(next);
          setPage(1);
        }}
        onPublishFilterChange={(next) => {
          setPublishFilter(next);
          setPage(1);
        }}
        onReset={resetFilters}
      />

      {isError ? (
        <div className="rounded-lg border border-[var(--bad)]/30 bg-[var(--bad-bg)] p-6 text-center space-y-2">
          <p className="text-sm text-[var(--bad)]">
            Không thể tải danh sách tài liệu tri thức.
          </p>
          <Button variant="secondary" size="sm" onClick={() => refetch()}>
            Thử lại
          </Button>
        </div>
      ) : (
        <KnowledgeTable
          items={data?.items ?? []}
          page={data?.page ?? page}
          limit={data?.limit ?? PAGE_LIMIT}
          total={data?.total ?? 0}
          isLoading={isLoading}
          hasActiveFilters={hasActiveFilters}
          canWrite={canWrite}
          onPageChange={setPage}
          onPreview={(doc) => setPreviewDocId(doc.id)}
          onTogglePublish={(doc) =>
            updateDoc.mutate({
              id: doc.id,
              payload: { isPublished: !doc.isPublished },
            })
          }
          onReupload={(doc) => {
            setReuploadTarget(doc);
            setIsUploadOpen(true);
          }}
          onDelete={(doc) => setDeletingDoc(doc)}
        />
      )}

      <KnowledgeUploadDialog
        isOpen={isUploadOpen}
        reuploadTarget={reuploadTarget}
        isPending={uploadDoc.isPending || reuploadDoc.isPending}
        onClose={() => {
          setIsUploadOpen(false);
          setReuploadTarget(null);
        }}
        onUpload={(payload) =>
          uploadDoc.mutate(payload, {
            onSuccess: () => setIsUploadOpen(false),
          })
        }
        onReupload={(id, file, title) =>
          reuploadDoc.mutate(
            { id, file, title },
            {
              onSuccess: () => {
                setIsUploadOpen(false);
                setReuploadTarget(null);
              },
            },
          )
        }
      />

      <KnowledgeChunkDrawer
        documentId={previewDocId}
        onClose={() => setPreviewDocId(null)}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingDoc)}
        variant="delete"
        title="Xóa tài liệu tri thức"
        description={
          deletingDoc
            ? `Bạn có chắc muốn xóa "${deletingDoc.title}" (${deletingDoc.chunkCount} phân đoạn)? Trợ lý AI sẽ ngừng trả lời theo tài liệu này ngay lập tức.`
            : ""
        }
        confirmText="Xóa vĩnh viễn"
        cancelText="Hủy bỏ"
        isLoading={deleteDoc.isPending}
        onClose={() => setDeletingDoc(null)}
        onConfirm={() => {
          if (!deletingDoc) return;
          deleteDoc.mutate(deletingDoc.id, {
            onSuccess: () => setDeletingDoc(null),
          });
        }}
      />
    </div>
  );
}
