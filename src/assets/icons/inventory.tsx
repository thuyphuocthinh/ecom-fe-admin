import type { ComponentProps } from "react";

export function InventoryIcon(props: ComponentProps<"svg">) {
  return (
    <svg fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3-4.03 2.42z" />
      <path d="m7 16.5-4.74-2.85M7 16.5l5-3M7 16.5v5.17" />
      <path d="M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5l-5 3z" />
      <path d="m17 16.5-5-3M17 16.5l4.74-2.85M17 16.5v5.17" />
      <path d="m7.97 4.42 4.03-2.42 4.03 2.42a2 2 0 0 1 .97 1.71v3.24a2 2 0 0 1-.97 1.71L12 13.5 7.97 11.08a2 2 0 0 1-.97-1.71V6.13a2 2 0 0 1 .97-1.71z" />
      <path d="M12 8.5 7.26 5.65M12 8.5l4.74-2.85M12 8.5v5" />
    </svg>
  );
}
