import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "./App";

describe("Admin Shell Integration Test", () => {
  it("renders Admin Shell layout with sidebar and header", () => {
    render(<App />);

    // Brand and navigation in sidebar
    const sidebar = screen.getByTestId("sidebar");
    expect(within(sidebar).getByText("Ecom")).toBeInTheDocument();
    expect(within(sidebar).getByText("Quản trị")).toBeInTheDocument();
    expect(within(sidebar).getByText("Tổng quan")).toBeInTheDocument();

    // Default route content (Dashboard placeholder)
    expect(
      screen.getByRole("heading", { level: 1, name: /bảng điều khiển \(dashboard\)/i })
    ).toBeInTheDocument();
  });

  it("navigates to different section when sidebar item is clicked", async () => {
    const user = userEvent.setup();
    render(<App />);

    // Click 'Đơn hàng' in sidebar
    const sidebar = screen.getByTestId("sidebar");
    const ordersLink = within(sidebar).getByRole("link", { name: /đơn hàng/i });
    await user.click(ordersLink);

    expect(
      screen.getByRole("heading", { level: 1, name: /quản lý đơn hàng \(orders\)/i })
    ).toBeInTheDocument();
  });
});
