import { Icon } from "@/components/common/Icon";
import { Button, Tooltip } from "@/components/ui";
import type { OpsDomain } from "../constants/ai-assistant.constants";
import { useSmoothStreamedText } from "../hooks/useSmoothStreamedText";
import type { AiChatMessage } from "../types/ai-chat.types";
import { AiMarkdownContent } from "./AiMarkdownContent";
import { AiOpsResultCards } from "./AiOpsResultCards";
import { AiStarterOptions } from "./AiStarterOptions";

export interface AiMessageBubbleProps {
  message: AiChatMessage;
  domain: OpsDomain;
  isLast: boolean;
  isStreaming: boolean;
  onSelectStarter: (prompt: string) => void;
  onRetryReset: () => void;
  onNavigate?: () => void;
}

export function AiMessageBubble({
  message,
  domain,
  isLast,
  isStreaming,
  onSelectStarter,
  onRetryReset,
  onNavigate,
}: AiMessageBubbleProps) {
  const renderedContent = useSmoothStreamedText(
    message.content,
    message.role === "assistant" && isLast && isStreaming,
  );
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-lg px-3 py-2 bg-[var(--accent)] text-white text-[13px] leading-relaxed whitespace-pre-line">
          {message.content}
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
              onClick={onRetryReset}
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

  const hasVisibleBody = Boolean(message.content) || Boolean(message.resultCards);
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
        </div>
      </div>

      {message.showStarters && isLast && !isStreaming && (
        <AiStarterOptions domain={domain} onSelect={onSelectStarter} />
      )}
    </div>
  );
}
