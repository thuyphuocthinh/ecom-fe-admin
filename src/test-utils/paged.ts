import type { PagedList } from "@/libs/api";

/** A page that holds all the given rows, for tests that stand in for the API. */
export function pagedOf<T>(items: T[], page = 1, limit = 10): PagedList<T> {
  return {
    items,
    page,
    limit,
    total: items.length,
    totalPages: Math.max(1, Math.ceil(items.length / limit)),
  };
}
