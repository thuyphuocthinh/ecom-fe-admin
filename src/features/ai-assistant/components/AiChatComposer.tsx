import {
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from "react";
import { Icon } from "@/components/common/Icon";
import { Button, Textarea, Tooltip } from "@/components/ui";
import { AI_COMPOSER_LIMITS } from "../constants/ai-assistant.constants";

export interface AiChatComposerProps {
  disabled?: boolean;
  isStreaming?: boolean;
  onSubmit: (value: string) => void;
  onStop?: () => void;
}

export function AiChatComposer({
  disabled,
  isStreaming = false,
  onSubmit,
  onStop,
}: AiChatComposerProps) {
  const [draft, setDraft] = useState("");
  const [isOverflowing, setIsOverflowing] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const syncHeight = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const nextHeight = Math.min(
      Math.max(el.scrollHeight, AI_COMPOSER_LIMITS.MIN_HEIGHT_PX),
      AI_COMPOSER_LIMITS.MAX_HEIGHT_PX,
    );
    el.style.height = `${nextHeight}px`;
    setIsOverflowing(el.scrollHeight > AI_COMPOSER_LIMITS.MAX_HEIGHT_PX);
  };

  const submitCurrent = () => {
    const trimmed = draft.trim();
    if (!trimmed || disabled) return;
    onSubmit(trimmed);
    setDraft("");
    setIsOverflowing(false);
    if (textareaRef.current) {
      textareaRef.current.style.height = `${AI_COMPOSER_LIMITS.MIN_HEIGHT_PX}px`;
    }
  };

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setDraft(e.target.value);
    syncHeight();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submitCurrent();
    }
  };

  return (
    <div className="p-3 bg-[var(--surface)] border-t border-[var(--line)] shrink-0">
      <div className="flex items-end gap-2">
        <Textarea
          ref={textareaRef}
          rows={1}
          value={draft}
          disabled={disabled}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          aria-label="Nội dung tin nhắn gửi trợ lý vận hành"
          placeholder="Nhập câu hỏi (Shift+Enter xuống dòng)..."
          containerClassName="flex-1"
          className={`min-h-[40px] max-h-[120px] px-3 py-2 text-[13px] leading-[1.45] resize-none ${
            isOverflowing ? "overflow-y-auto" : "overflow-y-hidden"
          }`}
        />
        {isStreaming ? (
          <Tooltip content="Dừng phản hồi" side="top">
            <Button
              variant="danger-ghost"
              size="icon"
              shape="control"
              onClick={onStop}
              aria-label="Dừng phản hồi"
              className="shrink-0 border border-[var(--line)]"
            >
              <Icon name="square" size={14} />
            </Button>
          </Tooltip>
        ) : (
          <Button
            variant="primary"
            size="icon"
            shape="control"
            disabled={disabled || !draft.trim()}
            onClick={submitCurrent}
            aria-label="Gửi tin nhắn"
            className="shrink-0"
          >
            <Icon name="send" size={16} />
          </Button>
        )}
      </div>
    </div>
  );
}
