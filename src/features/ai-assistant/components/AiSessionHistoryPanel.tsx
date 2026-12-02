import { useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/common/Icon";
import { Badge, Button, ConfirmDialog, Tooltip } from "@/components/ui";
import { formatRelativeDateTime } from "@/utils/format";
import {
  mapBackendDomainToOpsDomain,
  OPS_DOMAIN_MAP,
} from "../constants/ai-assistant.constants";
import {
  useAdminAiSessionsQuery,
  useArchiveAdminAiSessionMutation,
} from "../hooks/useAdminAiSessionsQuery";
import type { AdminAiChatSessionSummary } from "../types/ai-chat.types";

export interface AiSessionHistoryPanelProps {
  activeSessionId: string | null;
  onSelectSession: (session: AdminAiChatSessionSummary) => Promise<boolean>;
  onNewChat: () => void;
  onBack: () => void;
  onActiveSessionArchived: () => void;
}

export function AiSessionHistoryPanel({
  activeSessionId,
  onSelectSession,
  onNewChat,
  onBack,
  onActiveSessionArchived,
}: AiSessionHistoryPanelProps) {
  const { data, isPending, isError, refetch } = useAdminAiSessionsQuery(true);
  const archiveMutation = useArchiveAdminAiSessionMutation();
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] =
    useState<AdminAiChatSessionSummary | null>(null);
  const [openError, setOpenError] = useState<string | null>(null);

  const sessions: AdminAiChatSessionSummary[] = data?.data ?? [];
  const isDeleting = archiveMutation.isPending;

  async function handleSelect(session: AdminAiChatSessionSummary) {
    if (openingId || isDeleting) return;
    setOpenError(null);
    setOpeningId(session.id);
    const ok = await onSelectSession(session);
    setOpeningId(null);
    if (ok) {
      onBack();
    } else {
      setOpenError("Không tải được nội dung phiên trò chuyện này. Hãy thử lại.");
    }
  }

  async function handleConfirmDelete(): Promise<void> {
    if (!pendingDelete || isDeleting) return;
    const target = pendingDelete;
    try {
      await archiveMutation.mutateAsync(target.id);
      toast.success("Đã xóa phiên trò chuyện khỏi lịch sử");
      setPendingDelete(null);
      if (target.id === activeSessionId) {
        onActiveSessionArchived();
      }
    } catch {
      // Global api.onError already surfaces user-facing toast
    }
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--bg)]">
      <div className="px-3.5 py-2 border-b border-[var(--line)] bg-[var(--surface)] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <Button
            variant="icon"
            size="icon-sm"
            onClick={onBack}
            aria-label="Quay lại hội thoại"
          >
            <Icon name="arrow-left" size={15} />
          </Button>
          <span className="text-xs font-semibold text-[var(--fg)] truncate">
            Lịch sử trò chuyện Ops
          </span>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            onNewChat();
            onBack();
          }}
        >
          <Icon name="plus" size={14} />
          <span>Phiên mới</span>
        </Button>
      </div>

      {openError && (
        <div
          role="alert"
          className="px-3.5 py-2 text-xs border-b border-[var(--line)] bg-[var(--warn-bg)] text-[var(--warn)] shrink-0"
        >
          {openError}
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {isPending ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2 text-xs text-[var(--muted)]">
            <span className="w-5 h-5 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
            <span>Đang tải lịch sử trò chuyện...</span>
          </div>
        ) : isError ? (
          <div className="py-10 text-center space-y-2.5">
            <p className="text-xs text-[var(--muted)]">
              Chưa tải được danh sách phiên trò chuyện.
            </p>
            <Button variant="secondary" size="sm" onClick={() => void refetch()}>
              Thử lại
            </Button>
          </div>
        ) : sessions.length === 0 ? (
          <div className="py-12 px-4 text-center space-y-2">
            <div className="size-10 mx-auto rounded-lg bg-[var(--surface)] border border-[var(--line)] text-[var(--muted)] flex items-center justify-center">
              <Icon name="history" size={18} />
            </div>
            <p className="text-sm font-medium text-[var(--fg)]">
              Chưa có phiên trò chuyện nào
            </p>
            <p className="text-xs text-[var(--muted)]">
              Các phiên trao đổi với Trợ lý Vận hành AI sẽ tự động lưu tại đây
              để bạn mở lại và tra cứu tiếp.
            </p>
          </div>
        ) : (
          sessions.map((session) => {
            const isActive = session.id === activeSessionId;
            const isOpening = openingId === session.id;
            const opsDomain = mapBackendDomainToOpsDomain(session.domain);
            const domainLabel = opsDomain
              ? OPS_DOMAIN_MAP[opsDomain].label
              : null;

            return (
              <div
                key={session.id}
                role="button"
                tabIndex={0}
                onClick={() => void handleSelect(session)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    void handleSelect(session);
                  }
                }}
                aria-current={isActive ? "true" : undefined}
                className={`group w-full text-left rounded-lg border px-3 py-2.5 transition-colors cursor-pointer flex items-start gap-2 ${
                  isActive
                    ? "bg-[var(--accent-soft)] border-[var(--accent)]/40"
                    : "bg-[var(--surface)] border-[var(--line)] hover:border-[var(--accent)]/40"
                }`}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[var(--fg)] truncate">
                      {session.title}
                    </p>
                    <span className="text-[11px] text-[var(--muted)] shrink-0">
                      {formatRelativeDateTime(session.lastActiveAt)}
                    </span>
                  </div>
                  {session.lastMessagePreview &&
                    session.lastMessagePreview !== session.title && (
                      <p className="text-[11px] text-[var(--muted)] truncate mt-0.5">
                        {session.lastMessagePreview}
                      </p>
                    )}
                  <div className="flex items-center flex-wrap gap-1.5 mt-1.5 text-[11px] text-[var(--muted)]">
                    {domainLabel && <Badge tone="neutral">{domainLabel}</Badge>}
                    <span>{session.messageCount} lượt hỏi</span>
                    {isActive && (
                      <span className="text-[var(--accent-text)] font-medium">
                        · Đang mở
                      </span>
                    )}
                    {isOpening && (
                      <span className="inline-flex items-center gap-1 text-[var(--accent-text)]">
                        <span className="w-3 h-3 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
                        Đang mở...
                      </span>
                    )}
                  </div>
                </div>

                <Tooltip content="Xóa khỏi lịch sử" side="left">
                  <Button
                    variant="icon"
                    size="icon-sm"
                    disabled={isDeleting || isOpening}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!isDeleting && !openingId) setPendingDelete(session);
                    }}
                    aria-label={`Xóa phiên trò chuyện ${session.title}`}
                    className="opacity-70 group-hover:opacity-100 shrink-0"
                  >
                    <Icon name="trash" size={14} />
                  </Button>
                </Tooltip>
              </div>
            );
          })
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(pendingDelete)}
        onClose={() => {
          if (!isDeleting) setPendingDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        variant="delete"
        title="Xóa phiên trò chuyện?"
        description={
          <>
            Bạn có chắc muốn xóa{" "}
            <strong className="text-[var(--fg)]">
              “{pendingDelete?.title}”
            </strong>{" "}
            khỏi lịch sử? Hành động này không thể hoàn tác.
          </>
        }
        confirmText="Xóa phiên"
        isLoading={isDeleting}
      />
    </div>
  );
}
