import type { ComponentProps } from "react";
import { cx } from "@/utils/cx";

export type InputProps = ComponentProps<"input">;

export function Input({ className = "", type = "text", ...props }: InputProps) {
  return (
    <input
      type={type}
      className={cx(
        "w-full h-8 px-2.5 rounded-md border border-[var(--line-strong)] bg-[var(--surface)] text-[13px] text-[var(--fg)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]",
        className
      )}
      {...props}
    />
  );
}
