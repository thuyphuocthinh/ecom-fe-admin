import { forwardRef, useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { cx } from "@/utils/cx";

export interface CheckboxProps extends Omit<ComponentProps<"input">, "type"> {
  indeterminate?: boolean;
  label?: ReactNode;
  containerClassName?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  {
    indeterminate = false,
    label,
    containerClassName,
    className = "",
    id,
    disabled,
    ...props
  },
  forwardedRef
) {
  const localRef = useRef<HTMLInputElement>(null);

  // Synchronize forwarded ref and local ref
  useEffect(() => {
    if (!forwardedRef) return;
    if (typeof forwardedRef === "function") {
      forwardedRef(localRef.current);
    } else {
      (forwardedRef as React.MutableRefObject<HTMLInputElement | null>).current = localRef.current;
    }
  }, [forwardedRef]);

  // Handle indeterminate DOM property
  useEffect(() => {
    if (localRef.current) {
      localRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  const checkboxId = id || (typeof label === "string" ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

  return (
    <label
      htmlFor={checkboxId}
      className={cx(
        "inline-flex items-center gap-2 cursor-pointer select-none",
        disabled ? "opacity-50 cursor-not-allowed" : "",
        containerClassName
      )}
    >
      <input
        ref={localRef}
        id={checkboxId}
        type="checkbox"
        disabled={disabled}
        className={cx(
          "w-4 h-4 rounded border border-[var(--line-strong)] text-[var(--accent)] accent-[var(--accent)] cursor-pointer transition-colors focus:ring-1 focus:ring-[var(--accent)] focus:outline-none disabled:cursor-not-allowed",
          className
        )}
        {...props}
      />
      {label && <span className="text-[13px] text-[var(--fg)] font-medium">{label}</span>}
    </label>
  );
});
