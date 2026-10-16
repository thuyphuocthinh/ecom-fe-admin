import type { ComponentProps } from "react";

export function CategoriesIcon(props: ComponentProps<"svg">) {
  return (
    <svg fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M13 10h7a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-2.5l-1.5-2H13a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1z" />
      <path d="M13 21h7a1 1 0 0 0 1-1v-3a1 1 0 0 0-1-1h-7a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1z" />
      <path d="M3 5h4a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" />
      <path d="M8 8h4M8 18h4" />
    </svg>
  );
}
