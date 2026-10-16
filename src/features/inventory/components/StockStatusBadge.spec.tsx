import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { StockStatusBadge } from "./StockStatusBadge";

describe("StockStatusBadge", () => {
  it("renders 'Hết hàng' with bad tone when available is 0", () => {
    render(<StockStatusBadge available={0} />);
    const badge = screen.getByTestId("stock-badge-out");
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveTextContent("Hết hàng");
    expect(badge).toHaveClass("bg-[var(--bad-bg)]");
  });

  it("renders 'Sắp hết' with warn tone when available is between 1 and 10", () => {
    render(<StockStatusBadge available={5} lowStockThreshold={10} />);
    const badge = screen.getByTestId("stock-badge-low");
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveTextContent("Sắp hết");
    expect(badge).toHaveClass("bg-[var(--warn-bg)]");
  });

  it("renders nothing when available is greater than threshold", () => {
    const { container } = render(<StockStatusBadge available={15} lowStockThreshold={10} />);
    expect(container.firstChild).toBeNull();
  });
});
