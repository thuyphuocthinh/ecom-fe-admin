import type { ComponentProps } from "react";
import { cn } from "@/utils/cn";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "danger"
  | "danger-ghost"
  | "icon";
export type ButtonSize = "sm" | "md" | "icon-sm" | "icon" | "icon-lg";
export type ButtonShape = "control" | "pill" | "card";
export type ButtonAlign = "center" | "between";

export interface ButtonProps extends ComponentProps<"button"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  shape?: ButtonShape;
  align?: ButtonAlign;
  wrap?: boolean;
  loading?: boolean;
}

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] border-transparent",
  secondary:
    "bg-[var(--surface)] text-[var(--fg)] border-[var(--line-strong)] hover:bg-[var(--subtle)]",
  ghost:
    "text-[var(--muted)] hover:bg-[var(--subtle)] hover:text-[var(--fg)] border-transparent",
  danger: "bg-[var(--bad)] text-white hover:opacity-90 border-transparent",
  "danger-ghost":
    "text-[var(--bad)] hover:bg-[var(--bad-bg)] border-transparent",
  icon: "text-[var(--muted)] hover:bg-[var(--subtle)] hover:text-[var(--fg)] border-transparent",
};

const SHAPES: Record<ButtonShape, string> = {
  control: "rounded-md",
  pill: "rounded-full",
  card: "rounded-lg",
};

const ALIGNS: Record<ButtonAlign, string> = {
  center: "justify-center",
  between: "justify-between",
};

const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: "h-7 px-2 text-xs",
  md: "h-8 px-3 text-[13px]",
  "icon-sm": "w-8 h-8 p-0",
  icon: "w-10 h-10 p-0",
  "icon-lg": "w-12 h-12 p-0",
};

export function Button({
  variant = "secondary",
  size = "md",
  shape = "control",
  align = "center",
  wrap = false,
  loading = false,
  type = "button",
  disabled,
  className = "",
  children,
  ...props
}: ButtonProps) {
  const resolvedSize =
    variant === "icon" && (size === "sm" || size === "md") ? "icon-sm" : size;

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center gap-1.5 font-medium cursor-pointer border transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
        ALIGNS[align],
        SHAPES[shape],
        wrap ? "whitespace-normal" : "whitespace-nowrap",
        VARIANTS[variant],
        BUTTON_SIZES[resolvedSize],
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
