import { Icon } from "@/components/common/Icon";
import { Button, Image, Tooltip } from "@/components/ui";
import type { OpsDomain } from "../constants/ai-assistant.constants";
import { useSmoothStreamedText } from "../hooks/useSmoothStreamedText";
import type { AiChatMessage, AiPendingApproval } from "../types/ai-chat.types";
import { AiApprovalCard } from "./AiApprovalCard";
import { AiMarkdownContent } from "./AiMarkdownContent";
import { AiOpsResultCards } from "./AiOpsResultCards";
import { AiStarterOptions } from "./AiStarterOptions";

export interface AiMessageBubbleProps {
  message: AiChatMessage;
  domain: OpsDomain;
  isLast: boolean;
  isStreaming: boolean;
  onSelectStarter: (prompt: string) => void;
  onRetry?: () => void;
  onRetryReset?: () => void;
  onApprovalDecision?: (
    assistantId: string,
    approval: AiPendingApproval,
    action: "approve" | "reject",
  ) => void;
  onNavigate?: () => void;
}

export function AiMessageBubble({
  message,
  domain,
  isLast,
  isStreaming,
  onSelectStarter,
  onRetry,
  onRetryReset,
  onApprovalDecision,
  onNavigate,
}: AiMessageBubbleProps) {
  const handleRetry = onRetry ?? onRetryReset;
  const renderedContent = useSmoothStreamedText(
    message.content,
    message.role === "assistant" && isLast && isStreaming,
  );
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-lg px-3 py-2 bg-[var(--accent)] text-white text-[13px] leading-relaxed whitespace-pre-line space-y-2">
          {message.images && message.images.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {message.images.map((url) => (
                <Image
                  key={url}
                  src={url}
                  alt="Ảnh đính kèm"
                  className="size-14 rounded-md object-cover border border-white/25"
                  shimmer={false}
                />
              ))}
            </div>
          )}
          <div>{message.content}</div>
        </div>
      </div>
    );
  }

  if (message.errorMessage) {
    return (
      <div className="flex justify-start">
        <div className="max-w-[92%] rounded-lg p-3 bg-[var(--bad-bg)] border border-[var(--bad)]/25 text-[var(--bad)] text-xs flex items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <div className="font-semibold">Chưa gửi được tin nhắn</div>
            <p className="leading-relaxed">{message.errorMessage}</p>
          </div>
          <Tooltip content="Thử lại" side="left">
            <Button
              variant="danger-ghost"
              size="icon-sm"
              shape="pill"
              onClick={handleRetry}
              aria-label="Thử lại"
              className="shrink-0 hover:bg-[var(--bad)]/15"
            >
              <Icon name="rotate-ccw" size={16} />
            </Button>
          </Tooltip>
        </div>
      </div>
    );
  }

  const hasVisibleBody =
    Boolean(message.content) ||
    Boolean(message.resultCards) ||
    Boolean(message.approval);
  if (!hasVisibleBody) return null;

  return (
    <div className="space-y-2.5">
      <div className="flex justify-start">
        <div className="max-w-[92%] rounded-lg px-3 py-2.5 bg-[var(--surface)] border border-[var(--line)] text-[var(--fg)] text-[13px] leading-relaxed">
          {renderedContent && (
            <AiMarkdownContent
              content={renderedContent}
              onNavigate={onNavigate}
            />
          )}
          {message.resultCards && (
            <AiOpsResultCards bundle={message.resultCards} />
          )}
          {message.approval && onApprovalDecision && (
            <AiApprovalCard
              approval={message.approval}
              disabled={isStreaming}
              onDecision={(action) =>
                onApprovalDecision(message.id, message.approval!, action)
              }
            />
          )}
        </div>
      </div>

      {message.showStarters && isLast && !isStreaming && (
        <AiStarterOptions domain={domain} onSelect={onSelectStarter} />
      )}
    </div>
  );
}
