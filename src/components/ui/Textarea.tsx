import { forwardRef, type ComponentProps } from "react";
import { cn } from "@/utils/cn";

export interface TextareaProps extends ComponentProps<"textarea"> {
  label?: string;
  error?: string;
  hint?: string;
  containerClassName?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  {
    label,
    error,
    hint,
    containerClassName,
    id,
    required,
    className = "",
    disabled,
    rows = 3,
    ...props
  },
  ref
) {
  const textareaId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

  return (
    <div className={cn("w-full", containerClassName)}>
      {label && (
        <label
          htmlFor={textareaId}
          className="block text-[13px] font-medium text-[var(--fg)] mb-1.5"
        >
          {label} {required && <span className="text-[var(--bad)]">*</span>}
        </label>
      )}

      <textarea
        ref={ref}
        id={textareaId}
        required={required}
        disabled={disabled}
        rows={rows}
        className={cn(
          "block w-full p-2.5 rounded-md border bg-[var(--surface)] text-[13px] text-[var(--fg)] placeholder:text-[var(--muted)] transition-colors focus:outline-none focus:ring-1 resize-y disabled:opacity-50 disabled:cursor-not-allowed",
          error
            ? "border-[var(--bad)] focus:border-[var(--bad)] focus:ring-[var(--bad)]"
            : "border-[var(--line-strong)] focus:border-[var(--accent)] focus:ring-[var(--accent)]",
          className
        )}
        {...props}
      />

      {error ? (
        <p className="mt-1 text-xs text-[var(--bad)] font-medium">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-[var(--muted)]">{hint}</p>
      ) : null}
    </div>
  );
});
