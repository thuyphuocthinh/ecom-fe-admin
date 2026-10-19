import type { PageMeta } from "./types";

/**
 * One page of a list read by page number: the rows, and where this page sits in the whole list.
 * The backend sends the position in `meta`; a screen needs it for the page buttons and the total.
 */
export interface PagedList<T> {
  items: T[];
  page: number;
  limit: number;
  /** How many rows match in all (the rows of this page are only some of them) */
  total: number;
  totalPages: number;
}

/**
 * Turns an answer of the API into a `PagedList`. When the answer carries no `meta` (it should
 * always have one), the page is taken as the whole list so the screen still works.
 */
export function toPagedList<T>(
  result: { data: T[] | null | undefined; meta?: PageMeta },
  requested: { page?: number; limit?: number } = {},
): PagedList<T> {
  const items = result.data ?? [];
  const meta = result.meta;
  const limit = meta?.limit ?? requested.limit ?? Math.max(items.length, 1);
  const total = meta?.total ?? items.length;
  return {
    items,
    page: meta?.page ?? requested.page ?? 1,
    limit,
    total,
    totalPages: meta?.totalPages ?? Math.max(1, Math.ceil(total / limit)),
  };
}

/** An empty page, for a screen that has no answer yet. */
export function emptyPagedList<T>(limit = 10): PagedList<T> {
  return { items: [], page: 1, limit, total: 0, totalPages: 1 };
}
