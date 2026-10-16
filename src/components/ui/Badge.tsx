import type { ComponentProps } from "react";
import { cx } from "@/utils/cx";

export type BadgeTone = "ok" | "warn" | "info" | "bad" | "neutral";

export interface BadgeProps extends ComponentProps<"span"> {
  tone?: BadgeTone;
}

const TONES: Record<BadgeTone, string> = {
  ok: "bg-[var(--ok-bg)] text-[var(--ok)]",
  warn: "bg-[var(--warn-bg)] text-[var(--warn)]",
  info: "bg-[var(--info-bg)] text-[var(--info)]",
  bad: "bg-[var(--bad-bg)] text-[var(--bad)]",
  neutral: "bg-[var(--subtle)] text-[var(--muted)]",
};

export function Badge({
  tone = "neutral",
  className = "",
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cx(
        "inline-flex items-center h-5 px-1.5 rounded text-xs font-medium whitespace-nowrap",
        TONES[tone],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
