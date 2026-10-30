import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { DebouncedSearchInput } from "./DebouncedSearchInput";

describe("DebouncedSearchInput", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders with placeholder and does not call onSearch on initial mount", () => {
    const handleSearch = vi.fn();
    render(
      <DebouncedSearchInput
        placeholder="Tìm kiếm…"
        aria-label="Tìm kiếm"
        onSearch={handleSearch}
      />
    );

    const input = screen.getByLabelText("Tìm kiếm");
    expect(input).toBeInTheDocument();
    expect(input).toHaveValue("");
    expect(handleSearch).not.toHaveBeenCalled();
  });

  it("updates input immediately but debounces onSearch call", () => {
    const handleSearch = vi.fn();
    render(
      <DebouncedSearchInput
        aria-label="Tìm kiếm"
        onSearch={handleSearch}
        debounceMs={250}
      />
    );

    const input = screen.getByLabelText("Tìm kiếm");

    fireEvent.change(input, { target: { value: "a" } });
    expect(input).toHaveValue("a");
    expect(handleSearch).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: "ab" } });
    expect(input).toHaveValue("ab");
    expect(handleSearch).not.toHaveBeenCalled();

    // Advance time by 200ms (not yet 250ms)
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(handleSearch).not.toHaveBeenCalled();

    // Advance time remaining 50ms
    act(() => {
      vi.advanceTimersByTime(50);
    });
    expect(handleSearch).toHaveBeenCalledTimes(1);
    expect(handleSearch).toHaveBeenCalledWith("ab");
  });

  it("syncs external value change", () => {
    const handleSearch = vi.fn();
    const { rerender } = render(
      <DebouncedSearchInput
        value="initial"
        aria-label="Tìm kiếm"
        onSearch={handleSearch}
      />
    );

    const input = screen.getByLabelText("Tìm kiếm");
    expect(input).toHaveValue("initial");

    rerender(
      <DebouncedSearchInput
        value=""
        aria-label="Tìm kiếm"
        onSearch={handleSearch}
      />
    );
    expect(input).toHaveValue("");
  });
});
