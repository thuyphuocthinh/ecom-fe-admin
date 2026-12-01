import {
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from "react";
import { Icon } from "@/components/common/Icon";
import {
  Button,
  FileTrigger,
  Image,
  Textarea,
  Tooltip,
} from "@/components/ui";
import { ApiError } from "@/libs/api";
import {
  AI_COMPOSER_LIMITS,
  AI_IMAGE_LIMITS,
} from "../constants/ai-assistant.constants";

export interface AiChatComposerProps {
  disabled?: boolean;
  isStreaming?: boolean;
  onUploadImage?: (file: File) => Promise<string>;
  onSubmit: (value: string, images?: string[]) => void;
  onStop?: () => void;
}

export function AiChatComposer({
  disabled,
  isStreaming = false,
  onUploadImage,
  onSubmit,
  onStop,
}: AiChatComposerProps) {
  const [draft, setDraft] = useState("");
  const [attachments, setAttachments] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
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

  const handleSelectFiles = async (files: File[]) => {
    if (!onUploadImage || disabled || isUploading) return;
    const remainingSlots = AI_IMAGE_LIMITS.MAX_ATTACHMENTS - attachments.length;
    if (remainingSlots <= 0) return;

    const batch = files.slice(0, remainingSlots);
    setUploadError(null);
    setIsUploading(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of batch) {
        if (file.size > AI_IMAGE_LIMITS.MAX_BYTES) {
          throw new Error("Ảnh vượt quá giới hạn 5MB.");
        }
        uploadedUrls.push(await onUploadImage(file));
      }
      setAttachments((prev) =>
        [...prev, ...uploadedUrls].slice(0, AI_IMAGE_LIMITS.MAX_ATTACHMENTS),
      );
    } catch (error) {
      const msg =
        error instanceof ApiError
          ? error.userMessage
          : error instanceof Error
            ? error.message
            : "Không thể tải ảnh lên lúc này.";
      setUploadError(msg);
    } finally {
      setIsUploading(false);
    }
  };

  const submitCurrent = () => {
    const trimmed = draft.trim();
    if (!trimmed || disabled || isUploading) return;
    const sentImages = attachments.length > 0 ? attachments : undefined;
    if (sentImages) {
      onSubmit(trimmed, sentImages);
    } else {
      onSubmit(trimmed);
    }
    setDraft("");
    setAttachments([]);
    setUploadError(null);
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

  const showCounter =
    draft.length >= AI_COMPOSER_LIMITS.COUNTER_WARN_THRESHOLD;
  const canAddMore =
    Boolean(onUploadImage) &&
    attachments.length < AI_IMAGE_LIMITS.MAX_ATTACHMENTS;

  return (
    <div className="p-3 bg-[var(--surface)] border-t border-[var(--line)] shrink-0 space-y-1.5">
      {attachments.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {attachments.map((url) => (
            <div key={url} className="relative">
              <Image
                src={url}
                alt="Ảnh sắp gửi"
                className="size-12 rounded-md object-cover border border-[var(--line)]"
                shimmer={false}
              />
              <Button
                variant="secondary"
                size="icon-sm"
                shape="pill"
                aria-label="Gỡ ảnh đính kèm"
                onClick={() =>
                  setAttachments((prev) => prev.filter((item) => item !== url))
                }
                className="absolute -top-1.5 -right-1.5 !w-5 !h-5 shadow-xs"
              >
                <Icon name="x" size={11} />
              </Button>
            </div>
          ))}
        </div>
      )}

      {uploadError && (
        <p role="alert" className="text-[11px] text-[var(--bad)]">
          {uploadError}
        </p>
      )}

      <div className="flex items-end gap-2">
        {onUploadImage && (
          <FileTrigger
            accept={AI_IMAGE_LIMITS.ACCEPT}
            multiple
            disabled={disabled || isUploading || !canAddMore}
            onSelectFiles={(files) => {
              void handleSelectFiles(files);
            }}
          >
            {(openPicker) => (
              <Tooltip
                content={
                  canAddMore
                    ? "Đính kèm ảnh (tối đa 3 ảnh)"
                    : "Đã đủ tối đa 3 ảnh"
                }
                side="top"
              >
                <Button
                  variant="ghost"
                  size="icon"
                  shape="control"
                  loading={isUploading}
                  disabled={disabled || isUploading || !canAddMore}
                  onClick={openPicker}
                  aria-label="Đính kèm ảnh"
                  className="shrink-0"
                >
                  {!isUploading && <Icon name="image" size={17} />}
                </Button>
              </Tooltip>
            )}
          </FileTrigger>
        )}

        <Textarea
          ref={textareaRef}
          rows={1}
          value={draft}
          maxLength={AI_COMPOSER_LIMITS.MAX_PROMPT_LENGTH}
          disabled={disabled}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          aria-label="Nội dung tin nhắn gửi trợ lý vận hành"
          placeholder="Nhập câu hỏi..."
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
            disabled={disabled || isUploading || !draft.trim()}
            onClick={submitCurrent}
            aria-label="Gửi tin nhắn"
            className="shrink-0"
          >
            <Icon name="send" size={16} />
          </Button>
        )}
      </div>
      {showCounter && (
        <div
          className={`text-right text-[11px] font-mono tabular-nums ${
            draft.length >= AI_COMPOSER_LIMITS.MAX_PROMPT_LENGTH
              ? "text-[var(--warn)] font-medium"
              : "text-[var(--muted)]"
          }`}
        >
          {draft.length}/{AI_COMPOSER_LIMITS.MAX_PROMPT_LENGTH}
        </div>
      )}
    </div>
  );
}
