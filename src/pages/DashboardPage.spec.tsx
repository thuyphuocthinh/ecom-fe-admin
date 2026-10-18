import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { DashboardPage } from "./DashboardPage";

describe("DashboardPage Component", () => {
  function renderDashboard() {
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
      },
    });

    return render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <DashboardPage />
        </MemoryRouter>
      </QueryClientProvider>
    );
  }

  it("renders 4 KPI summary cards with initial 7-day range", () => {
    renderDashboard();

    expect(within(screen.getByTestId("kpi-revenue")).getByText("Tổng doanh thu")).toBeInTheDocument();
    expect(within(screen.getByTestId("kpi-orders")).getByText("Đơn hàng")).toBeInTheDocument();
    expect(within(screen.getByTestId("kpi-products")).getByText("Sản phẩm đang bán")).toBeInTheDocument();
    expect(within(screen.getByTestId("kpi-users")).getByText("Khách hàng")).toBeInTheDocument();

    // Verify formatted values for 7d
    expect(screen.getByText(/145\.280\.000/)).toBeInTheDocument();
    expect(screen.getByText(/182 đơn/)).toBeInTheDocument();
  });

  it("switches time range between 7, 14, and 30 days and updates totals", async () => {
    const user = userEvent.setup();
    renderDashboard();

    const btn14 = screen.getByRole("button", { name: "14 ngày" });
    const btn30 = screen.getByRole("button", { name: "30 ngày" });

    // Switch to 14 days
    await user.click(btn14);
    expect(btn14).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText(/268\.768\.000/)).toBeInTheDocument();
    expect(screen.getByText(/337 đơn/)).toBeInTheDocument();
    expect(
      screen.getByText(/Đang xem dữ liệu thống kê trong 14 ngày gần nhất/i)
    ).toBeInTheDocument();

    // Switch to 30 days
    await user.click(btn30);
    expect(btn30).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText(/523\.008\.000/)).toBeInTheDocument();
    expect(screen.getByText(/655 đơn/)).toBeInTheDocument();
    expect(
      screen.getByText(/Đang xem dữ liệu thống kê trong 30 ngày gần nhất/i)
    ).toBeInTheDocument();
  });

  it("renders revenue chart, top products, todo list, and recent orders", () => {
    renderDashboard();

    // Chart header
    expect(
      screen.getByRole("heading", { level: 2, name: /doanh thu theo ngày/i })
    ).toBeInTheDocument();

    // Top products header and first item
    expect(
      screen.getByRole("heading", { level: 2, name: /sản phẩm bán chạy/i })
    ).toBeInTheDocument();
    expect(screen.getByText("Áo sơ mi Oxford Classic Fit")).toBeInTheDocument();

    // Todo list
    expect(
      screen.getByRole("heading", { level: 2, name: /việc cần xử lý ngay/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Đơn hàng CONFIRMED chờ chuyển giao vận/i)).toBeInTheDocument();

    // Recent orders
    expect(
      screen.getByRole("heading", { level: 2, name: /đơn hàng mới nhất/i })
    ).toBeInTheDocument();
    expect(screen.getByText("ORD-9821")).toBeInTheDocument();
    expect(screen.getByText("Nguyễn Văn An")).toBeInTheDocument();

    // Link to orders
    const viewAllLink = screen.getByRole("link", { name: /xem tất cả đơn/i });
    expect(viewAllLink).toHaveAttribute("href", "/orders");
  });
});
