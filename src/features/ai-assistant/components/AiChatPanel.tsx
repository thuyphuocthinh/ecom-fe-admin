import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/common/Icon";
import {
  Badge,
  Button,
  StatusTabs,
  Tooltip,
  type StatusTabItem,
} from "@/components/ui";
import {
  AI_TOOL_LABELS,
  OPS_DOMAIN_CONFIGS,
  OPS_DOMAIN_MAP,
  type OpsDomain,
} from "../constants/ai-assistant.constants";
import type {
  AdminAiChatSessionSummary,
  AiChatMessage,
  AiPendingApproval,
} from "../types/ai-chat.types";
import { AiChatComposer } from "./AiChatComposer";
import { AiMessageBubble } from "./AiMessageBubble";
import { AiSessionHistoryPanel } from "./AiSessionHistoryPanel";

export interface AiChatPanelProps {
  domain: OpsDomain;
  sessionId?: string | null;
  allowedDomains: OpsDomain[];
  messages: AiChatMessage[];
  isStreaming: boolean;
  isReconnecting: boolean;
  isLoadingHistory?: boolean;
  activeToolName?: string | null;
  reconnectNotice: string | null;
  onSelectDomain: (domain: OpsDomain) => void;
  onSelectSession?: (session: AdminAiChatSessionSummary) => Promise<boolean>;
  onSend: (prompt: string, images?: string[]) => void;
  onRetry?: () => void;
  onApprovalDecision?: (
    assistantId: string,
    approval: AiPendingApproval,
    action: "approve" | "reject",
  ) => void;
  onUploadImage?: (file: File) => Promise<string>;
  onStop?: () => void;
  onReset: () => void;
  onClose: () => void;
  onNavigate?: () => void;
}

export function AiChatPanel({
  domain,
  sessionId = null,
  allowedDomains,
  messages,
  isStreaming,
  isReconnecting,
  isLoadingHistory = false,
  activeToolName = null,
  reconnectNotice,
  onSelectDomain,
  onSelectSession,
  onSend,
  onRetry,
  onApprovalDecision,
  onUploadImage,
  onStop,
  onReset,
  onClose,
  onNavigate,
}: AiChatPanelProps) {
  const [showHistory, setShowHistory] = useState(false);
  const feedRef = useRef<HTMLDivElement | null>(null);
  const streamingStatusLabel = isReconnecting
    ? "Đang khôi phục kết nối..."
    : activeToolName
      ? (AI_TOOL_LABELS[activeToolName] ?? "Đang xử lý công cụ...")
      : "Đang tổng hợp dữ liệu...";

  useEffect(() => {
    const container = feedRef.current;
    if (container && !showHistory) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages, isStreaming, showHistory]);

  const domainTabs = useMemo<StatusTabItem<OpsDomain>[]>(
    () =>
      OPS_DOMAIN_CONFIGS.filter((cfg) =>
        allowedDomains.includes(cfg.key),
      ).map((cfg) => ({
        key: cfg.key,
        label: cfg.label,
      })),
    [allowedDomains],
  );

  return (
    <section
      aria-label="Hộp thoại Trợ lý Vận hành AI"
      className="pointer-events-auto w-[min(460px,calc(100vw-2.5rem))] h-[min(620px,calc(100dvh-6rem))] bg-[var(--surface)] border border-[var(--line-strong)] rounded-xl shadow-2xl flex flex-col overflow-hidden"
    >
      <header className="px-4 py-2.5 border-b border-[var(--line)] bg-[var(--surface)] flex items-center justify-between gap-2.5 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="size-8 rounded-md bg-[var(--accent-soft)] border border-[var(--accent)]/25 text-[var(--accent-text)] flex items-center justify-center shrink-0">
            <Icon name="bot" size={18} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-[var(--fg)] truncate">
                Trợ lý Vận hành AI
              </h2>
              <Badge tone="ok">Sẵn sàng</Badge>
            </div>
            <p className="text-[11px] text-[var(--muted)] truncate mt-0.5">
              {OPS_DOMAIN_MAP[domain].subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {onSelectSession && (
            <Tooltip
              content={
                showHistory ? "Quay lại cuộc trò chuyện" : "Lịch sử trò chuyện"
              }
              side="bottom"
            >
              <Button
                variant="icon"
                size="icon-sm"
                onClick={() => setShowHistory((v) => !v)}
                aria-label="Lịch sử trò chuyện"
                aria-pressed={showHistory}
                className={
                  showHistory
                    ? "text-[var(--accent-text)] bg-[var(--accent-soft)]"
                    : undefined
                }
              >
                <Icon name="history" size={16} />
              </Button>
            </Tooltip>
          )}
          <Tooltip content="Cuộc trò chuyện mới" side="bottom">
            <Button
              variant="icon"
              size="icon-sm"
              onClick={() => {
                setShowHistory(false);
                onReset();
              }}
              aria-label="Cuộc trò chuyện mới"
            >
              <Icon name="square-pen" size={16} />
            </Button>
          </Tooltip>
          <Tooltip content="Đóng" side="bottom">
            <Button
              variant="icon"
              size="icon-sm"
              onClick={onClose}
              aria-label="Đóng hộp thoại"
            >
              <Icon name="x" size={16} />
            </Button>
          </Tooltip>
        </div>
      </header>

      {showHistory && onSelectSession ? (
        <AiSessionHistoryPanel
          activeSessionId={sessionId}
          onSelectSession={onSelectSession}
          onNewChat={onReset}
          onBack={() => setShowHistory(false)}
          onActiveSessionArchived={onReset}
        />
      ) : (
        <>
          {domainTabs.length > 1 && (
            <StatusTabs
              tabs={domainTabs}
              activeKey={domain}
              onTabChange={onSelectDomain}
              ariaLabel="Phạm vi trợ lý vận hành"
              className="px-3 bg-[var(--surface)] shrink-0"
            />
          )}

          {reconnectNotice && (
            <div
              role="status"
              className="px-3.5 py-2 text-xs border-b border-[var(--line)] bg-[var(--warn-bg)] text-[var(--warn)] font-medium shrink-0"
            >
              {reconnectNotice}
            </div>
          )}

          <div
            ref={feedRef}
            className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[var(--bg)]"
          >
            {isLoadingHistory ? (
              <div className="py-12 flex flex-col items-center justify-center gap-2 text-xs text-[var(--muted)]">
                <span className="w-5 h-5 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
                <span>Đang tải phiên trò chuyện...</span>
              </div>
            ) : (
              <>
                {messages.map((msg, index) => (
                  <AiMessageBubble
                    key={msg.id}
                    message={msg}
                    domain={domain}
                    isLast={index === messages.length - 1}
                    isStreaming={isStreaming}
                    onSelectStarter={(prompt) => onSend(prompt)}
                    onRetry={onRetry ?? onReset}
                    onApprovalDecision={onApprovalDecision}
                    onNavigate={onNavigate}
                  />
                ))}

                {isStreaming && (
                  <div className="flex justify-start">
                    <div className="rounded-lg px-3 py-2 bg-[var(--surface)] border border-[var(--line)] text-xs text-[var(--muted)] inline-flex items-center gap-2">
                      <span className="w-3.5 h-3.5 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
                      <span>{streamingStatusLabel}</span>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          <AiChatComposer
            disabled={isStreaming || isLoadingHistory}
            isStreaming={isStreaming}
            onUploadImage={onUploadImage}
            onSubmit={onSend}
            onStop={onStop}
          />
        </>
      )}
    </section>
  );
}
