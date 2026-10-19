import { renderHook, act } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { usePagination } from "./usePagination";

describe("usePagination", () => {
  it("starts on page 1 with the given page size", () => {
    const { result } = renderHook(() => usePagination("", 20));

    expect(result.current.page).toBe(1);
    expect(result.current.limit).toBe(20);
  });

  it("moves to another page", () => {
    const { result } = renderHook(() => usePagination(""));

    act(() => result.current.setPage(3));

    expect(result.current.page).toBe(3);
  });

  it("goes back to page 1 when the page size changes", () => {
    const { result } = renderHook(() => usePagination(""));
    act(() => result.current.setPage(4));

    act(() => result.current.setLimit(50));

    expect(result.current).toMatchObject({ page: 1, limit: 50 });
  });

  it("goes back to page 1 when the filters change", () => {
    const { result, rerender } = renderHook(
      ({ key }) => usePagination(key),
      { initialProps: { key: "status=A" } },
    );
    act(() => result.current.setPage(5));

    rerender({ key: "status=B" });

    expect(result.current.page).toBe(1);
  });

  it("keeps the page when the filters do not change", () => {
    const { result, rerender } = renderHook(
      ({ key }) => usePagination(key),
      { initialProps: { key: "x" } },
    );
    act(() => result.current.setPage(5));

    rerender({ key: "x" });

    expect(result.current.page).toBe(5);
  });

  it("moves back to the last page when the current one no longer exists", () => {
    const { result } = renderHook(() => usePagination(""));
    act(() => result.current.setPage(6));

    act(() => result.current.fit(4));

    expect(result.current.page).toBe(4);
  });

  it("does nothing when the number of pages is unknown or the page exists", () => {
    const { result } = renderHook(() => usePagination(""));
    act(() => result.current.setPage(2));

    act(() => result.current.fit(undefined));
    act(() => result.current.fit(5));

    expect(result.current.page).toBe(2);
  });
});
