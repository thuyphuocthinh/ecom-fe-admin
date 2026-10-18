import { describe, it, expect, vi } from "vitest";
import { render, screen, act, fireEvent } from "@testing-library/react";
import { Tooltip } from "./Tooltip";

describe("Tooltip Component", () => {
  it("renders trigger child and does not show tooltip initially", () => {
    render(
      <Tooltip content="Tooltip nội dung">
        <button type="button">Trigger Button</button>
      </Tooltip>
    );

    expect(screen.getByRole("button", { name: /trigger button/i })).toBeInTheDocument();
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("shows tooltip on mouse enter and hides on mouse leave", () => {
    vi.useFakeTimers();

    render(
      <Tooltip content="Tooltip nội dung" delay={50}>
        <button type="button">Trigger Button</button>
      </Tooltip>
    );

    const button = screen.getByRole("button", { name: /trigger button/i });

    // Mouse enter triggers open
    act(() => {
      fireEvent.mouseEnter(button);
      vi.advanceTimersByTime(60);
    });

    const tooltip = screen.getByRole("tooltip");
    expect(tooltip).toBeInTheDocument();
    expect(tooltip).toHaveTextContent("Tooltip nội dung");

    // Mouse leave triggers close
    act(() => {
      fireEvent.mouseLeave(button);
    });

    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

    vi.useRealTimers();
  });

  it("does not show tooltip when disabled is true", () => {
    vi.useFakeTimers();

    render(
      <Tooltip content="Tooltip nội dung" disabled={true} delay={50}>
        <button type="button">Trigger Button</button>
      </Tooltip>
    );

    const button = screen.getByRole("button", { name: /trigger button/i });

    act(() => {
      fireEvent.mouseEnter(button);
      vi.advanceTimersByTime(100);
    });

    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

    vi.useRealTimers();
  });

  it("closes tooltip when Escape key is pressed", () => {
    vi.useFakeTimers();

    render(
      <Tooltip content="Tooltip nội dung" delay={50}>
        <button type="button">Trigger Button</button>
      </Tooltip>
    );

    const button = screen.getByRole("button", { name: /trigger button/i });

    act(() => {
      fireEvent.mouseEnter(button);
      vi.advanceTimersByTime(60);
    });

    expect(screen.getByRole("tooltip")).toBeInTheDocument();

    act(() => {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    });

    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

    vi.useRealTimers();
  });
});
