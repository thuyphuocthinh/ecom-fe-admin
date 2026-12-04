import { useCallback } from "react";
import { useSearchParams } from "react-router";

/**
 * Syncs a single selected entity ID (e.g. `orderId`, `ticketId`, `voucherId`)
 * with URL query params using `replace: true` as the single source of truth.
 */
export function useUrlSelection(
  paramKey: string,
): [string | null, (value: string | null) => void] {
  const [searchParams, setSearchParams] = useSearchParams();
  const value = searchParams.get(paramKey);

  const setValue = useCallback(
    (nextValue: string | null) => {
      setSearchParams(
        (prev) => {
          if (nextValue) {
            if (prev.get(paramKey) === nextValue) return prev;
            const next = new URLSearchParams(prev);
            next.set(paramKey, nextValue);
            return next;
          }
          if (!prev.has(paramKey)) return prev;
          const next = new URLSearchParams(prev);
          next.delete(paramKey);
          return next;
        },
        { replace: true },
      );
    },
    [paramKey, setSearchParams],
  );

  return [value, setValue];
}
