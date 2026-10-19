import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { DashboardPage } from "./DashboardPage";
import { dashboardService } from "@/features/dashboard";
import type { DashboardData } from "@/features/dashboard";
import { dashboardFor } from "@/test-utils/dashboard";

describe("DashboardPage Component", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(dashboardService, "getDashboardData").mockImplementation(async (days = 7) =>
      days === 7
        ? dashboardFor(7, 12345000, 34)
        : days === 14
          ? dashboardFor(14, 23456000, 61)
          : dashboardFor(30, 45678000, 120),
    );
  });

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

  it("shows a loader, not made-up figures, until the backend answers", async () => {
    let answer: (data: DashboardData) => void = () => undefined;
    vi.spyOn(dashboardService, "getDashboardData").mockImplementation(
      () => new Promise<DashboardData>((resolve) => (answer = resolve)),
    );

    renderDashboard();

    expect(screen.getByTestId("page-loader")).toBeInTheDocument();
    expect(screen.queryByTestId("kpi-revenue")).toBeNull();

    answer(dashboardFor(7, 12345000, 34));
    await waitFor(() => expect(screen.getByTestId("kpi-revenue")).toBeInTheDocument());
    expect(screen.queryByTestId("page-loader")).toBeNull();
  });

  it("renders the 4 KPI cards with the numbers the backend sent for the 7-day range", async () => {
    renderDashboard();

    const revenue = await screen.findByTestId("kpi-revenue");
    expect(within(revenue).getByText("Tổng doanh thu")).toBeInTheDocument();
    expect(within(screen.getByTestId("kpi-orders")).getByText("Đơn hàng")).toBeInTheDocument();
    expect(within(screen.getByTestId("kpi-products")).getByText("Sản phẩm đang bán")).toBeInTheDocument();
    expect(within(screen.getByTestId("kpi-users")).getByText("Khách hàng")).toBeInTheDocument();

    expect(screen.getByText(/12\.345\.000/)).toBeInTheDocument();
    expect(screen.getByText(/34 đơn/)).toBeInTheDocument();
    // The old stand-in figures are gone
    expect(screen.queryByText(/145\.280\.000/)).toBeNull();
  });

  it("switches the range and asks the backend for 14 and then 30 days", async () => {
    const user = userEvent.setup();
    renderDashboard();
    await screen.findByTestId("kpi-revenue");

    await user.click(screen.getByRole("button", { name: "14 ngày" }));
    expect(screen.getByRole("button", { name: "14 ngày" })).toHaveAttribute("aria-pressed", "true");
    expect(await screen.findByText(/23\.456\.000/)).toBeInTheDocument();
    expect(screen.getByText(/61 đơn/)).toBeInTheDocument();
    expect(dashboardService.getDashboardData).toHaveBeenCalledWith(14);
    expect(
      screen.getByText(/Đang xem dữ liệu thống kê trong 14 ngày gần nhất/i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "30 ngày" }));
    expect(await screen.findByText(/45\.678\.000/)).toBeInTheDocument();
    expect(dashboardService.getDashboardData).toHaveBeenCalledWith(30);
  });

  it("renders revenue chart, top products, todo list, and recent orders from the backend", async () => {
    renderDashboard();

    expect(
      await screen.findByRole("heading", { level: 2, name: /doanh thu theo ngày/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: /sản phẩm bán chạy/i })
    ).toBeInTheDocument();
    expect(screen.getByText("Áo thun Cotton")).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { level: 2, name: /việc cần xử lý ngay/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Đơn hàng CONFIRMED chờ chuyển giao vận/i)).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { level: 2, name: /đơn hàng mới nhất/i })
    ).toBeInTheDocument();
    expect(screen.getByText("7001")).toBeInTheDocument();
    expect(screen.getByText("Lê Văn Bình")).toBeInTheDocument();

    const viewAllLink = screen.getByRole("link", { name: /xem tất cả đơn/i });
    expect(viewAllLink).toHaveAttribute("href", "/orders");
  });

  it("says it could not load, with a retry button, instead of showing invented numbers", async () => {
    const user = userEvent.setup();
    const getData = vi
      .spyOn(dashboardService, "getDashboardData")
      .mockRejectedValueOnce(new Error("down"))
      .mockResolvedValue(dashboardFor(7, 12345000, 34));
    renderDashboard();

    expect(await screen.findByRole("alert")).toHaveTextContent("Không tải được số liệu");
    expect(screen.queryByTestId("kpi-revenue")).toBeNull();

    await user.click(screen.getByRole("button", { name: "Thử lại" }));

    expect(await screen.findByTestId("kpi-revenue")).toBeInTheDocument();
    expect(getData).toHaveBeenCalledTimes(2);
  });
});
