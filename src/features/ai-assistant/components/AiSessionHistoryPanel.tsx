import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Icon } from "@/components/common/Icon";
import { Badge, Button, ConfirmDialog, Tooltip } from "@/components/ui";
import { useDebounce } from "@/hooks/useDebounce";
import { formatRelativeDateTime } from "@/utils/format";
import {
  mapBackendDomainToOpsDomain,
  OPS_DOMAIN_MAP,
} from "../constants/ai-assistant.constants";
import {
  useAdminAiSessionsQuery,
  useArchiveAdminAiSessionMutation,
  useRenameAdminAiSessionMutation,
} from "../hooks/useAdminAiSessionsQuery";
import type { AdminAiChatSessionSummary } from "../types/ai-chat.types";

const DOMAIN_FILTER_OPTIONS = [
  { value: "all", label: "Tất cả" },
  { value: "ops-all", label: "Tổng hợp" },
  { value: "ops-orders", label: "Đơn hàng" },
  { value: "ops-inventory", label: "Kho hàng" },
  { value: "ops-analytics", label: "Thống kê" },
] as const;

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
  const [searchInput, setSearchInput] = useState("");
  const [domainFilter, setDomainFilter] = useState<string>("all");
  const debouncedSearch = useDebounce(searchInput, 300);

  const {
    data,
    isPending,
    isError,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    refetch,
  } = useAdminAiSessionsQuery({
    enabled: true,
    q: debouncedSearch,
    domain: domainFilter,
  });

  const archiveMutation = useArchiveAdminAiSessionMutation();
  const renameMutation = useRenameAdminAiSessionMutation();
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [pendingDelete, setPendingDelete] =
    useState<AdminAiChatSessionSummary | null>(null);
  const [openError, setOpenError] = useState<string | null>(null);

  const sessions = useMemo(
    () => data?.pages.flatMap((page) => page.data) ?? [],
    [data],
  );
  const isDeleting = archiveMutation.isPending;

  async function handleSelect(session: AdminAiChatSessionSummary) {
    if (openingId || isDeleting || editingId === session.id) return;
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

  async function handleSaveRename(sessionId: string): Promise<void> {
    const trimmed = editingTitle.trim();
    const original = sessions.find((s) => s.id === sessionId)?.title;
    setEditingId(null);
    if (!trimmed || trimmed === original) return;
    try {
      await renameMutation.mutateAsync({ sessionId, title: trimmed });
      toast.success("Đã đổi tên phiên trò chuyện");
    } catch {
      // Global api.onError already surfaces user-facing toast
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

      <div className="px-3 py-2 border-b border-[var(--line)] bg-[var(--surface)] space-y-2 shrink-0">
        <div className="relative">
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Tìm phiên trò chuyện..."
            aria-label="Tìm phiên trò chuyện"
            className="w-full h-8 rounded-md border border-[var(--line)] bg-[var(--bg)] pl-8 pr-3 text-xs text-[var(--fg)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)]"
          />
          <Icon
            name="search"
            size={14}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted)] pointer-events-none"
          />
        </div>

        <div className="flex items-center gap-1 flex-wrap">
          {DOMAIN_FILTER_OPTIONS.map((opt) => {
            const active = domainFilter === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setDomainFilter(opt.value)}
                className={`px-2 py-0.5 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-[var(--accent)] text-white"
                    : "bg-[var(--bg)] text-[var(--muted)] border border-[var(--line)] hover:text-[var(--fg)]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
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
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void refetch()}
            >
              Thử lại
            </Button>
          </div>
        ) : sessions.length === 0 ? (
          <div className="py-12 px-4 text-center space-y-2">
            <div className="size-10 mx-auto rounded-lg bg-[var(--surface)] border border-[var(--line)] text-[var(--muted)] flex items-center justify-center">
              <Icon name="history" size={18} />
            </div>
            <p className="text-sm font-medium text-[var(--fg)]">
              {debouncedSearch.trim() || domainFilter !== "all"
                ? "Không tìm thấy phiên phù hợp"
                : "Chưa có phiên trò chuyện nào"}
            </p>
            <p className="text-xs text-[var(--muted)]">
              {debouncedSearch.trim() || domainFilter !== "all"
                ? "Thử đổi từ khóa hoặc bộ lọc phân hệ."
                : "Các phiên trao đổi với Trợ lý Vận hành AI sẽ tự động lưu tại đây để bạn mở lại và tra cứu tiếp."}
            </p>
          </div>
        ) : (
          <>
            {sessions.map((session) => {
              const isActive = session.id === activeSessionId;
              const isOpening = openingId === session.id;
              const isEditing = editingId === session.id;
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
                    if (isEditing) return;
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
                      {isEditing ? (
                        <input
                          autoFocus
                          value={editingTitle}
                          maxLength={120}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          onKeyDown={(e) => {
                            e.stopPropagation();
                            if (e.key === "Enter") {
                              void handleSaveRename(session.id);
                            }
                            if (e.key === "Escape") {
                              setEditingId(null);
                            }
                          }}
                          onBlur={() => void handleSaveRename(session.id)}
                          aria-label="Tên phiên trò chuyện mới"
                          className="w-full h-6 rounded border border-[var(--accent)] bg-[var(--surface)] px-1.5 text-xs font-semibold text-[var(--fg)] focus:outline-none"
                        />
                      ) : (
                        <p className="text-xs font-semibold text-[var(--fg)] truncate">
                          {session.title}
                        </p>
                      )}
                      {!isEditing && (
                        <span className="text-[11px] text-[var(--muted)] shrink-0">
                          {formatRelativeDateTime(session.lastActiveAt)}
                        </span>
                      )}
                    </div>
                    {session.lastMessagePreview &&
                      session.lastMessagePreview !== session.title && (
                        <p className="text-[11px] text-[var(--muted)] truncate mt-0.5">
                          {session.lastMessagePreview}
                        </p>
                      )}
                    <div className="flex items-center flex-wrap gap-1.5 mt-1.5 text-[11px] text-[var(--muted)]">
                      {domainLabel && (
                        <Badge tone="neutral">{domainLabel}</Badge>
                      )}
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

                  <div className="flex items-center gap-0.5 shrink-0">
                    <Tooltip content="Đổi tên" side="left">
                      <Button
                        variant="icon"
                        size="icon-sm"
                        disabled={isDeleting || isOpening}
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingId(session.id);
                          setEditingTitle(session.title);
                        }}
                        aria-label={`Đổi tên phiên trò chuyện ${session.title}`}
                        className="opacity-70 group-hover:opacity-100"
                      >
                        <Icon name="pencil" size={14} />
                      </Button>
                    </Tooltip>
                    <Tooltip content="Xóa khỏi lịch sử" side="left">
                      <Button
                        variant="icon"
                        size="icon-sm"
                        disabled={isDeleting || isOpening}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!isDeleting && !openingId)
                            setPendingDelete(session);
                        }}
                        aria-label={`Xóa phiên trò chuyện ${session.title}`}
                        className="opacity-70 group-hover:opacity-100"
                      >
                        <Icon name="trash" size={14} />
                      </Button>
                    </Tooltip>
                  </div>
                </div>
              );
            })}

            {hasNextPage && (
              <div className="pt-1 flex justify-center">
                <Button
                  variant="secondary"
                  size="sm"
                  loading={isFetchingNextPage}
                  onClick={() => void fetchNextPage()}
                >
                  Tải thêm phiên trò chuyện
                </Button>
              </div>
            )}
          </>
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
