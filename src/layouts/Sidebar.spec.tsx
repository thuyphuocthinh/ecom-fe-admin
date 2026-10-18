import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, act, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { AdminUIProvider } from "@/context/AdminUIContext";
import { Sidebar } from "./Sidebar";

describe("Sidebar Component", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it("renders all navigation items and brand title", () => {
    render(
      <AdminUIProvider>
        <MemoryRouter>
          <Sidebar />
        </MemoryRouter>
      </AdminUIProvider>
    );

    expect(screen.getByText("Ecom")).toBeInTheDocument();
    expect(screen.getByText("Tổng quan")).toBeInTheDocument();
    expect(screen.getByText("Đơn hàng")).toBeInTheDocument();
    expect(screen.getByText("Sản phẩm & SKU")).toBeInTheDocument();
    expect(screen.getByText("Danh mục")).toBeInTheDocument();
    expect(screen.getByText("Kho hàng (Inventory)")).toBeInTheDocument();
    expect(screen.getByText("Voucher & Giảm giá")).toBeInTheDocument();
    expect(screen.getByText("Khách hàng & Khóa")).toBeInTheDocument();
    expect(screen.getByText("Cấu hình & Kết nối")).toBeInTheDocument();
  });

  it("renders pending badges for orders", () => {
    render(
      <AdminUIProvider>
        <MemoryRouter>
          <Sidebar />
        </MemoryRouter>
      </AdminUIProvider>
    );

    const pendingBadge = screen.getByText("3");
    expect(pendingBadge).toBeInTheDocument();
  });

  it("shows global tooltip when sidebar is collapsed and hovered", () => {
    vi.useFakeTimers();
    localStorage.setItem("ecom_admin_collapsed", "true");

    render(
      <AdminUIProvider>
        <MemoryRouter>
          <Sidebar />
        </MemoryRouter>
      </AdminUIProvider>
    );

    const sidebar = screen.getByTestId("sidebar");
    expect(sidebar).toHaveAttribute("data-collapsed", "true");

    // Initially no tooltip
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

    // Hover over brand link at the top
    const brandLink = screen.getByLabelText(/về trang tổng quan/i);
    act(() => {
      fireEvent.mouseEnter(brandLink);
      vi.advanceTimersByTime(100);
    });

    const tooltip = screen.getByRole("tooltip");
    expect(tooltip).toBeInTheDocument();
    expect(tooltip).toHaveTextContent("Tổng quan");

    vi.useRealTimers();
  });

  it("does not show tooltip when sidebar is expanded", () => {
    vi.useFakeTimers();
    localStorage.setItem("ecom_admin_collapsed", "false");

    render(
      <AdminUIProvider>
        <MemoryRouter>
          <Sidebar />
        </MemoryRouter>
      </AdminUIProvider>
    );

    const sidebar = screen.getByTestId("sidebar");
    expect(sidebar).toHaveAttribute("data-collapsed", "false");

    const brandLink = screen.getByLabelText(/về trang tổng quan/i);
    act(() => {
      fireEvent.mouseEnter(brandLink);
      vi.advanceTimersByTime(100);
    });

    // Tooltip is disabled when expanded
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

    vi.useRealTimers();
  });
});
