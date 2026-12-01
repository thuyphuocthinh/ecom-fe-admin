import { useEffect, useMemo, useRef } from "react";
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
import type { AiChatMessage, AiPendingApproval } from "../types/ai-chat.types";
import { AiChatComposer } from "./AiChatComposer";
import { AiMessageBubble } from "./AiMessageBubble";

export interface AiChatPanelProps {
  domain: OpsDomain;
  allowedDomains: OpsDomain[];
  messages: AiChatMessage[];
  isStreaming: boolean;
  isReconnecting: boolean;
  activeToolName?: string | null;
  reconnectNotice: string | null;
  onSelectDomain: (domain: OpsDomain) => void;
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
  allowedDomains,
  messages,
  isStreaming,
  isReconnecting,
  activeToolName = null,
  reconnectNotice,
  onSelectDomain,
  onSend,
  onRetry,
  onApprovalDecision,
  onUploadImage,
  onStop,
  onReset,
  onClose,
  onNavigate,
}: AiChatPanelProps) {
  const feedRef = useRef<HTMLDivElement | null>(null);
  const streamingStatusLabel = isReconnecting
    ? "Đang khôi phục kết nối..."
    : activeToolName
      ? (AI_TOOL_LABELS[activeToolName] ?? "Đang xử lý công cụ...")
      : "Đang tổng hợp dữ liệu...";

  useEffect(() => {
    const container = feedRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages, isStreaming]);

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
          <Tooltip content="Cuộc trò chuyện mới" side="bottom">
            <Button
              variant="icon"
              size="icon-sm"
              onClick={onReset}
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
      </div>

      <AiChatComposer
        disabled={isStreaming}
        isStreaming={isStreaming}
        onUploadImage={onUploadImage}
        onSubmit={onSend}
        onStop={onStop}
      />
    </section>
  );
}
