import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Icon } from "./Icon";

describe("Icon component", () => {
  it("renders Dashboard icon with default and custom size", () => {
    render(<Icon name="dashboard" size={24} data-testid="dash-icon" />);
    const svg = screen.getByTestId("dash-icon");
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveAttribute("viewBox", "0 0 24 24");
    expect(svg).toHaveStyle({ width: "24px", height: "24px" });
  });

  it("renders Search icon with className", () => {
    render(<Icon name="search" className="w-4 h-4 text-muted" data-testid="search-icon" />);
    const svg = screen.getByTestId("search-icon");
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveClass("text-muted");
  });

  it("renders assistant icons (bot, square-pen, send, rotate-ccw)", () => {
    render(
      <>
        <Icon name="bot" data-testid="bot-icon" />
        <Icon name="square-pen" data-testid="pen-icon" />
        <Icon name="send" data-testid="send-icon" />
        <Icon name="rotate-ccw" data-testid="retry-icon" />
      </>,
    );
    expect(screen.getByTestId("bot-icon")).toBeInTheDocument();
    expect(screen.getByTestId("pen-icon")).toBeInTheDocument();
    expect(screen.getByTestId("send-icon")).toBeInTheDocument();
    expect(screen.getByTestId("retry-icon")).toBeInTheDocument();
  });

  it("returns null for non-existent icon", () => {
    // @ts-expect-error Testing invalid icon name
    const { container } = render(<Icon name="invalid_name" />);
    expect(container.firstChild).toBeNull();
  });
});
