import { forwardRef, type ComponentProps } from "react";
import { cn } from "@/utils/cn";
import { cx } from "@/utils/cx";
import { Icon } from "@/components/common/Icon";

export interface SelectOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends ComponentProps<"select"> {
  label?: string;
  error?: string;
  hint?: string;
  options?: SelectOption[];
  containerClassName?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  {
    label,
    error,
    hint,
    options,
    containerClassName,
    id,
    required,
    className = "",
    disabled,
    children,
    ...props
  },
  ref
) {
  const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

  return (
    <div className={cn("w-full", containerClassName)}>
      {label && (
        <label
          htmlFor={selectId}
          className="block text-[13px] font-medium text-[var(--fg)] mb-1.5"
        >
          {label} {required && <span className="text-[var(--bad)]">*</span>}
        </label>
      )}

      <div className="relative flex items-center">
        <select
          ref={ref}
          id={selectId}
          required={required}
          disabled={disabled}
          className={cx(
            "w-full h-8 pl-2.5 pr-7 rounded-md border bg-[var(--surface)] text-[13px] text-[var(--fg)] transition-colors focus:outline-none focus:ring-1 appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
            error
              ? "border-[var(--bad)] focus:border-[var(--bad)] focus:ring-[var(--bad)]"
              : "border-[var(--line-strong)] focus:border-[var(--accent)] focus:ring-[var(--accent)]",
            className
          )}
          {...props}
        >
          {options
            ? options.map((opt) => (
                <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                  {opt.label}
                </option>
              ))
            : children}
        </select>

        <span className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--muted)] flex items-center justify-center">
          <Icon name="chevron-down" size={14} />
        </span>
      </div>

      {error ? (
        <p className="mt-1 text-xs text-[var(--bad)] font-medium">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-[var(--muted)]">{hint}</p>
      ) : null}
    </div>
  );
});
