import { forwardRef, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/utils/cn";
import { cx } from "@/utils/cx";

export interface InputProps extends Omit<ComponentProps<"input">, "prefix"> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    error,
    hint,
    leftIcon,
    rightIcon,
    containerClassName,
    id,
    required,
    className = "",
    disabled,
    ...props
  },
  ref
) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

  return (
    <div className={cn("w-full", containerClassName)}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-[13px] font-medium text-[var(--fg)] mb-1.5"
        >
          {label} {required && <span className="text-[var(--bad)]">*</span>}
        </label>
      )}

      <div className="relative flex items-center">
        {leftIcon && (
          <span className="absolute left-2.5 text-[var(--muted)] pointer-events-none flex items-center justify-center">
            {leftIcon}
          </span>
        )}

        <input
          ref={ref}
          id={inputId}
          required={required}
          disabled={disabled}
          className={cx(
            "w-full h-8 px-2.5 rounded-md border bg-[var(--surface)] text-[13px] text-[var(--fg)] placeholder:text-[var(--muted)] transition-colors focus:outline-none focus:ring-1 disabled:opacity-50 disabled:cursor-not-allowed",
            leftIcon ? "pl-8" : "",
            rightIcon ? "pr-8" : "",
            error
              ? "border-[var(--bad)] focus:border-[var(--bad)] focus:ring-[var(--bad)]"
              : "border-[var(--line-strong)] focus:border-[var(--accent)] focus:ring-[var(--accent)]",
            className
          )}
          {...props}
        />

        {rightIcon && (
          <span className="absolute right-2.5 text-[var(--muted)] pointer-events-none flex items-center justify-center">
            {rightIcon}
          </span>
        )}
      </div>

      {error ? (
        <p className="mt-1 text-xs text-[var(--bad)] font-medium">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-[var(--muted)]">{hint}</p>
      ) : null}
    </div>
  );
});
