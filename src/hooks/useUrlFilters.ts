import { useCallback, useMemo, useRef } from "react";
import { useSearchParams } from "react-router";

export type FilterValue = string | number | boolean | null | undefined;

export interface UseUrlFiltersOptions<T extends Record<string, FilterValue>> {
  /** Default fallback values when param is not present in URL */
  defaultValues: T;
  /** Fallback aliases if query param differs from key (e.g. { q: ["query"] } reads either ?q or ?query) */
  aliasMap?: Partial<Record<keyof T, string[]>>;
}

export interface UseUrlFiltersReturn<T extends Record<string, FilterValue>> {
  /** Parsed filter values */
  filters: T;
  /** Update a single filter */
  setFilter: <K extends keyof T>(key: K, value: T[K]) => void;
  /** Update multiple filters simultaneously */
  setFilters: (updates: Partial<T>) => void;
  /** Reset all filters to default values */
  resetFilters: () => void;
  /** Underlying URLSearchParams */
  searchParams: URLSearchParams;
}

function parseParamValue<V extends FilterValue>(
  params: URLSearchParams,
  key: string,
  defaultValue: V,
  aliases?: string[]
): V {
  let raw = params.get(key);
  if (raw === null && aliases) {
    for (const alias of aliases) {
      raw = params.get(alias);
      if (raw !== null) break;
    }
  }

  if (raw === null) return defaultValue;

  if (typeof defaultValue === "number") {
    const num = Number(raw);
    return (Number.isNaN(num) ? defaultValue : num) as V;
  }
  if (typeof defaultValue === "boolean") {
    return (raw === "true") as V;
  }
  return raw as V;
}

export function useUrlFilters<T extends Record<string, FilterValue>>({
  defaultValues,
  aliasMap,
}: UseUrlFiltersOptions<T>): UseUrlFiltersReturn<T> {
  const [searchParams, setSearchParams] = useSearchParams();

  // Preserve referential stability when options are passed inline
  const defaultValuesRef = useRef(defaultValues);
  defaultValuesRef.current = defaultValues;
  const aliasMapRef = useRef(aliasMap);
  aliasMapRef.current = aliasMap;

  // Use primitive string representation: guarantees referential stability when URL does not change!
  const searchString = searchParams.toString();

  const filters = useMemo(() => {
    const currentDefaults = defaultValuesRef.current;
    const currentAliases = aliasMapRef.current;
    const result = {} as T;

    for (const [key, defaultValue] of Object.entries(currentDefaults)) {
      result[key as keyof T] = parseParamValue(
        searchParams,
        key,
        defaultValue as T[keyof T],
        currentAliases?.[key as keyof T]
      );
    }
    return result;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchString]);

  const setFilters = useCallback(
    (updates: Partial<T>) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          const currentDefaults = defaultValuesRef.current;
          const currentAliases = aliasMapRef.current;
          let changed = false;

          for (const [k, val] of Object.entries(updates)) {
            const defaultVal = currentDefaults[k as keyof T];

            // Clear any alias parameters to avoid duplicate keys like ?q=foo&query=foo
            const aliases = currentAliases?.[k as keyof T];
            if (aliases) {
              for (const alias of aliases) {
                if (next.has(alias)) {
                  next.delete(alias);
                  changed = true;
                }
              }
            }

            const currentVal = next.get(k);
            if (
              val === undefined ||
              val === null ||
              val === "" ||
              val === defaultVal
            ) {
              if (next.has(k)) {
                next.delete(k);
                changed = true;
              }
            } else {
              const strVal = String(val).trim();
              if (currentVal !== strVal) {
                next.set(k, strVal);
                changed = true;
              }
            }
          }

          // No-Op Guard: if nothing changed, preserve previous instance
          return changed ? next : prev;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const setFilter = useCallback(
    <K extends keyof T>(key: K, value: T[K]) => {
      setFilters({ [key]: value } as unknown as Partial<T>);
    },
    [setFilters]
  );

  const resetFilters = useCallback(() => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        const currentDefaults = defaultValuesRef.current;
        const currentAliases = aliasMapRef.current;
        let changed = false;

        for (const key of Object.keys(currentDefaults)) {
          if (next.has(key)) {
            next.delete(key);
            changed = true;
          }
          const aliases = currentAliases?.[key as keyof T];
          if (aliases) {
            for (const alias of aliases) {
              if (next.has(alias)) {
                next.delete(alias);
                changed = true;
              }
            }
          }
        }
        return changed ? next : prev;
      },
      { replace: true }
    );
  }, [setSearchParams]);

  return {
    filters,
    setFilter,
    setFilters,
    resetFilters,
    searchParams,
  };
}
