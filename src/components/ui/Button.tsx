import type { ComponentProps } from "react";
import { cx } from "@/utils/cx";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "danger-ghost" | "icon";
export type ButtonSize = "sm" | "md";

export interface ButtonProps extends ComponentProps<"button"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] border-transparent",
  secondary: "bg-[var(--surface)] text-[var(--fg)] border-[var(--line-strong)] hover:bg-[var(--subtle)]",
  ghost: "text-[var(--muted)] hover:bg-[var(--subtle)] hover:text-[var(--fg)] border-transparent",
  danger: "bg-[var(--bad)] text-white hover:opacity-90 border-transparent",
  "danger-ghost": "text-[var(--bad)] hover:bg-[var(--bad-bg)] border-transparent",
  icon: "w-8 h-8 p-0 text-[var(--muted)] hover:bg-[var(--subtle)] hover:text-[var(--fg)] border-transparent",
};

const BUTTON_SIZES: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "h-7 px-2 text-xs",
  md: "h-8 px-3 text-[13px]",
};

export function Button({
  variant = "secondary",
  size = "md",
  loading = false,
  type = "button",
  disabled,
  className = "",
  children,
  ...props
}: ButtonProps) {
  const sizeClass = variant === "icon" ? "" : BUTTON_SIZES[size] ?? BUTTON_SIZES.md;

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cx(
        "inline-flex items-center justify-center gap-1.5 rounded-md font-medium whitespace-nowrap cursor-pointer border transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
        VARIANTS[variant],
        sizeClass,
        className
      )}
      {...props}
    >
      {loading ? (
        <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : null}
      {children}
    </button>
  );
}
