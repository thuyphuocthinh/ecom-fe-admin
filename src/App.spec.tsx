import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { session } from "@/libs/api";
import { authService } from "@/features/auth";
import { dashboardService } from "@/features/dashboard";
import { orderService } from "@/features/orders";
import { dashboardFor } from "@/test-utils/dashboard";
import { pagedOf } from "@/test-utils/paged";
import { App } from "./App";

describe("Admin Shell Integration Test", () => {
  beforeEach(() => {
    // Authenticated admin session for shell navigation testing
    session.set({
      accessToken: "mock-admin-access-token",
      refreshToken: "mock-admin-refresh-token",
    });

    vi.spyOn(dashboardService, "getDashboardData").mockResolvedValue(
      dashboardFor(7, 12345000, 34),
    );
    vi.spyOn(orderService, "getOrders").mockResolvedValue(pagedOf([]));
    vi.spyOn(orderService, "getOrderCounts").mockResolvedValue({ "": 0 });

    vi.spyOn(authService, "getMe").mockResolvedValue({
      id: "admin-1",
      roles: [{ id: "r1", name: "SUPER_ADMIN" }],
      permissions: [],
      email: "admin@ecom.local",
      displayName: "Quản trị viên",
      avatarUrl: null,
      createdAt: new Date().toISOString(),
    });
  });

  it("renders Admin Shell layout with sidebar and header", async () => {
    render(<App />);

    // Brand and navigation in sidebar
    const sidebar = await screen.findByTestId("sidebar");
    expect(within(sidebar).getByText("Ecom")).toBeInTheDocument();
    expect(within(sidebar).getByText("Quản trị")).toBeInTheDocument();
    expect(within(sidebar).getByText("Tổng quan")).toBeInTheDocument();

    // Default route content (Dashboard analytics) resolved asynchronously
    expect(
      await screen.findByRole(
        "heading",
        { level: 2, name: /doanh thu theo ngày/i },
        { timeout: 4000 }
      )
    ).toBeInTheDocument();
  });

  it("navigates to different section when sidebar item is clicked", async () => {
    const user = userEvent.setup();
    render(<App />);

    // Click 'Đơn hàng' in sidebar
    const sidebar = await screen.findByTestId("sidebar", {}, { timeout: 4000 });
    const ordersLink = within(sidebar).getByRole("link", { name: /đơn hàng/i });
    await user.click(ordersLink);

    expect(
      await screen.findByRole(
        "heading",
        { level: 1, name: /quản lý đơn hàng/i },
        { timeout: 4000 }
      )
    ).toBeInTheDocument();
  });
});
