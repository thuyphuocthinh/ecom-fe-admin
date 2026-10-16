import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { useDebounce } from "./useDebounce";

describe("useDebounce hook", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns initial value immediately", () => {
    const { result } = renderHook(() => useDebounce("initial", 250));
    expect(result.current).toBe("initial");
  });

  it("updates value only after specified delay has elapsed", () => {
    const { result, rerender } = renderHook(
      ({ val, delay }) => useDebounce(val, delay),
      {
        initialProps: { val: "first", delay: 250 },
      }
    );

    expect(result.current).toBe("first");

    // Change input value
    rerender({ val: "second", delay: 250 });

    // Should still have previous value before timer fires
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(result.current).toBe("first");

    // Advance past delay
    act(() => {
      vi.advanceTimersByTime(50);
    });
    expect(result.current).toBe("second");
  });

  it("resets timer if value changes rapidly within delay window", () => {
    const { result, rerender } = renderHook(
      ({ val, delay }) => useDebounce(val, delay),
      {
        initialProps: { val: "a", delay: 250 },
      }
    );

    // Keystroke 1
    rerender({ val: "ab", delay: 250 });
    act(() => {
      vi.advanceTimersByTime(150);
    });

    // Keystroke 2 within window
    rerender({ val: "abc", delay: 250 });
    act(() => {
      vi.advanceTimersByTime(150);
    });

    // Should still be 'a' because timer reset on second stroke
    expect(result.current).toBe("a");

    // Let remaining delay expire
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(result.current).toBe("abc");
  });
});
