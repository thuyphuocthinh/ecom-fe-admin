import { useId } from "react";
import { Icon } from "@/components/common/Icon";
import type { UseFileUploadReturn } from "@/hooks/useFileUpload";
import { cn } from "@/utils/cn";
import { formatBytes } from "@/utils/format";
import { Button } from "./Button";

export interface FileUploadProps {
  controller: UseFileUploadReturn;
  accept?: string;
  label?: string;
  required?: boolean;
  placeholder?: string;
  hint?: string;
  disabled?: boolean;
  testId?: string;
  className?: string;
}

/**
 * Reusable generic file dropzone primitive matching Enterprise UI styling.
 * Works cleanly with `useFileUpload` for any file upload workflow.
 */
export function FileUpload({
  controller,
  accept,
  label,
  required = false,
  placeholder = "Chọn hoặc kéo thả tệp vào đây",
  hint,
  disabled = false,
  testId = "file-upload-input",
  className,
}: FileUploadProps) {
  const inputId = useId();
  const {
    file,
    error,
    isDragging,
    inputRef,
    clear,
    inputProps,
    dropzoneProps,
  } = controller;

  return (
    <div className={cn("w-full", className)}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-[13px] font-medium text-[var(--fg)] mb-1.5"
        >
          {label} {required && <span className="text-[var(--bad)]">*</span>}
        </label>
      )}

      <div
        {...(disabled ? {} : dropzoneProps)}
        className={cn(
          "relative rounded-lg border border-dashed transition-colors px-4 py-5",
          isDragging
            ? "border-[var(--accent)] bg-[var(--accent-soft)]/30"
            : error
              ? "border-[var(--bad)] bg-[var(--bad-bg)]/30"
              : "border-[var(--line-strong)] bg-[var(--subtle)]/40 hover:bg-[var(--subtle)]/70",
          disabled && "opacity-60 cursor-not-allowed",
        )}
      >
        <label
          htmlFor={inputId}
          className={cn(
            "flex flex-col items-center justify-center text-center",
            disabled ? "cursor-not-allowed" : "cursor-pointer",
          )}
        >
          <Icon
            name="folder-open"
            size={20}
            className="text-[var(--muted)] mb-1.5"
          />
          <span className="text-xs font-medium text-[var(--fg)] max-w-full truncate px-4">
            {file ? file.name : placeholder}
          </span>
          {(file || hint) && (
            <span className="text-[11px] text-[var(--muted)] mt-0.5">
              {file ? formatBytes(file.size) : hint}
            </span>
          )}
        </label>

        {file && !disabled && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={(e) => {
              e.preventDefault();
              clear();
            }}
            aria-label="Xóa tệp đã chọn"
            className="absolute top-2 right-2"
          >
            <Icon name="x" size={14} />
          </Button>
        )}

        <input
          ref={inputRef}
          id={inputId}
          data-testid={testId}
          type="file"
          accept={accept}
          disabled={disabled}
          onChange={inputProps.onChange}
          className="sr-only"
        />
      </div>

      {error && (
        <p className="mt-1.5 text-xs text-[var(--bad)]" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
