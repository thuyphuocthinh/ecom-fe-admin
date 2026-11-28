import type { ComponentProps } from "react";

export function BotIcon(props: ComponentProps<"svg">) {
  return (
    <svg
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      viewBox="0 0 24 24"
      aria-hidden="true"
      {...props}
    >
      <path d="M12 3v2m0 0a7 7 0 0 1 7 7v3a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4v-3a7 7 0 0 1 7-7Z" />
      <circle cx="9.5" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="14.5" cy="12" r="1" fill="currentColor" stroke="none" />
      <path d="M9.5 15.2c.7.6 1.5.8 2.5.8s1.8-.2 2.5-.8" />
    </svg>
  );
}
