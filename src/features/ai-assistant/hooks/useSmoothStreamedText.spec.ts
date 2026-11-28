import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useSmoothStreamedText } from "./useSmoothStreamedText";

describe("useSmoothStreamedText (admin)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders non-streaming text immediately and smooths active stream text", () => {
    const immediate = renderHook(() =>
      useSmoothStreamedText("Báo cáo doanh thu hôm nay", false),
    );
    expect(immediate.result.current).toBe("Báo cáo doanh thu hôm nay");

    const fullText = "Đang tổng hợp dữ liệu tồn kho theo từng SKU.";
    const streaming = renderHook(
      ({ text, active }: { text: string; active: boolean }) =>
        useSmoothStreamedText(text, active),
      { initialProps: { text: fullText, active: true } },
    );

    expect(streaming.result.current).toBe("");
    act(() => {
      vi.advanceTimersByTime(48);
    });
    expect(streaming.result.current.length).toBeGreaterThan(0);
    expect(streaming.result.current.length).toBeLessThan(fullText.length);

    streaming.rerender({ text: fullText, active: false });
    for (let i = 0; i < 15; i += 1) {
      act(() => {
        vi.advanceTimersByTime(24);
      });
    }
    expect(streaming.result.current).toBe(fullText);
  });
});
