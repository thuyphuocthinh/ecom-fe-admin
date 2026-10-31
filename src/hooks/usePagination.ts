import { useCallback, useState } from "react";

export interface Pagination {
  page: number;
  limit: number;
  setPage: (page: number) => void;
  /** Changing the page size goes back to page 1 */
  setLimit: (limit: number) => void;
  /** Call with the real number of pages once known: moves back when the current page no longer exists */
  fit: (totalPages: number | undefined) => void;
}

/**
 * The page and page size of a list read by page number. `resetKey` is any text that stands for the
 * filters of the list (search, status, ...): when it changes the list goes back to page 1, so a new
 * search never lands on "page 4 of 1".
 */
export function usePagination(
  resetKey: string,
  initialLimit = 10,
): Pagination {
  const [page, setPage] = useState(1);
  const [limit, setLimitState] = useState(initialLimit);
  const [seenKey, setSeenKey] = useState(resetKey);

  // Adjusting state while rendering is the React way to reset it when an input changes
  if (seenKey !== resetKey) {
    setSeenKey(resetKey);
    setPage(1);
  }

  return {
    page,
    limit,
    setPage,
    setLimit: (next) => {
      setLimitState(next);
      setPage(1);
    },
    fit: useCallback(
      (totalPages: number | undefined) => {
        if (totalPages !== undefined && totalPages > 0 && page > totalPages) {
          setPage(Math.max(1, totalPages));
        }
      },
      [page]
    ),
  };
}
