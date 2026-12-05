import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  render as renderWithoutQueries,
  screen,
  act,
  fireEvent,
  type RenderResult,
} from "@testing-library/react";
import type { ReactElement } from "react";
import { MemoryRouter, useNavigate } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AdminUIProvider } from "@/context/AdminUIContext";
import * as UsePermissionModule from "@/hooks/usePermission";
import { orderService } from "@/features/orders/services/order.service";
import { productService } from "@/features/products/services/product.service";
import { Sidebar } from "./Sidebar";

// The sidebar reads its badges from the backend, so it needs a query client
function render(ui: ReactElement): RenderResult {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return renderWithoutQueries(
    <QueryClientProvider client={client}>{ui}</QueryClientProvider>,
  );
}

describe("Sidebar Component", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(UsePermissionModule, "usePermission").mockReturnValue({
      hasPermission: vi.fn().mockReturnValue(true),
      hasAllPermissions: vi.fn().mockReturnValue(true),
      isSuperAdmin: true,
      roles: [{ id: "r1", name: "SUPER_ADMIN" }],
      permissions: [],
    });
    vi.spyOn(orderService, "getOrderCounts").mockResolvedValue({
      "": 9,
      CONFIRMED: 3,
    });
    vi.spyOn(productService, "getProductCounts").mockResolvedValue({
      "": 24,
      PUBLISHED: 20,
      DRAFT: 4,
      ARCHIVED: 0,
    });
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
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
    expect(screen.getByText("Vai trò & Phân quyền")).toBeInTheDocument();
    expect(screen.getByText("Cài đặt")).toBeInTheDocument();
  });

  it("filters out navigation items when user lacks the required permission", () => {
    vi.spyOn(UsePermissionModule, "usePermission").mockReturnValue({
      hasPermission: vi.fn().mockImplementation((perm) => perm === "orders:read"),
      hasAllPermissions: vi.fn(),
      isSuperAdmin: false,
      roles: [{ id: "r2", name: "ORDER_STAFF" }],
      permissions: ["orders:read"],
    });

    render(
      <AdminUIProvider>
        <MemoryRouter>
          <Sidebar />
        </MemoryRouter>
      </AdminUIProvider>
    );

    expect(screen.queryByText("Tổng quan")).not.toBeInTheDocument();
    expect(screen.getByText("Đơn hàng")).toBeInTheDocument();
    expect(screen.queryByText("Vai trò & Phân quyền")).not.toBeInTheDocument();
    expect(screen.queryByText("Sản phẩm & SKU")).not.toBeInTheDocument();
  });

  it("shows the real numbers from the backend beside orders and products", async () => {
    render(
      <AdminUIProvider>
        <MemoryRouter>
          <Sidebar />
        </MemoryRouter>
      </AdminUIProvider>
    );

    // 3 confirmed orders wait to be shipped; 24 products in all
    expect(await screen.findByText("3")).toBeInTheDocument();
    expect(await screen.findByText("24")).toBeInTheDocument();
  });

  it("shows no badge while the numbers are unknown or zero", async () => {
    vi.spyOn(orderService, "getOrderCounts").mockResolvedValue({ "": 0, CONFIRMED: 0 });
    vi.spyOn(productService, "getProductCounts").mockRejectedValue(new Error("down"));

    render(
      <AdminUIProvider>
        <MemoryRouter>
          <Sidebar />
        </MemoryRouter>
      </AdminUIProvider>
    );

    await act(async () => {});
    expect(screen.queryByText("3")).toBeNull();
    expect(screen.queryByText("24")).toBeNull();
    expect(screen.queryByText("0")).toBeNull();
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

  it("hides large badge text from collapsed icon dot and displays count inside hover tooltip", async () => {
    vi.spyOn(productService, "getProductCounts").mockResolvedValue({
      "": 3007,
      PUBLISHED: 2856,
      DRAFT: 151,
      ARCHIVED: 0,
    });
    localStorage.setItem("ecom_admin_collapsed", "true");

    render(
      <AdminUIProvider>
        <MemoryRouter>
          <Sidebar />
        </MemoryRouter>
      </AdminUIProvider>,
    );

    const productsLink = await screen.findByLabelText("Sản phẩm & SKU (3007)");
    expect(productsLink).toBeInTheDocument();
    // Numeric text must not render directly inside the collapsed 8px dot over the icon
    expect(screen.queryByText("3007")).not.toBeInTheDocument();

    vi.useFakeTimers();
    act(() => {
      fireEvent.mouseEnter(productsLink);
      vi.advanceTimersByTime(100);
    });

    const tooltip = screen.getByRole("tooltip");
    expect(tooltip).toHaveTextContent("Sản phẩm & SKU");
    expect(tooltip).toHaveTextContent("3007");

    vi.useRealTimers();
  });

  it("collapses and re-expands an active parent section even when a sub-item is selected", async () => {
    render(
      <AdminUIProvider>
        <MemoryRouter initialEntries={["/vouchers?status=ACTIVE"]}>
          <Sidebar />
        </MemoryRouter>
      </AdminUIProvider>
    );

    expect(screen.getByText("Tất cả voucher")).toBeInTheDocument();
    expect(screen.getByText("Đang diễn ra")).toBeInTheDocument();

    const collapseBtn = screen.getByRole("button", {
      name: "Thu gọn Voucher & Giảm giá",
    });
    expect(collapseBtn).toHaveAttribute("aria-expanded", "true");

    fireEvent.click(collapseBtn);

    // Flush async badge query resolution to ensure background re-renders do not re-open it
    await act(async () => {});

    expect(screen.queryByText("Tất cả voucher")).not.toBeInTheDocument();
    expect(screen.queryByText("Đang diễn ra")).not.toBeInTheDocument();

    const expandBtn = screen.getByRole("button", {
      name: "Mở rộng Voucher & Giảm giá",
    });
    expect(expandBtn).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(expandBtn);
    expect(screen.getByText("Tất cả voucher")).toBeInTheDocument();
  });

  it("auto-expands the new section when navigating to another parent route", () => {
    function NavTester() {
      const navigate = useNavigate();
      return (
        <>
          <Sidebar />
          <button type="button" onClick={() => navigate("/orders?status=CONFIRMED")}>
            Go orders
          </button>
        </>
      );
    }

    render(
      <AdminUIProvider>
        <MemoryRouter initialEntries={["/vouchers"]}>
          <NavTester />
        </MemoryRouter>
      </AdminUIProvider>
    );

    // Collapse active vouchers section first
    fireEvent.click(
      screen.getByRole("button", { name: "Thu gọn Voucher & Giảm giá" })
    );
    expect(screen.queryByText("Tất cả voucher")).not.toBeInTheDocument();
    expect(screen.queryByText("Chờ giao")).not.toBeInTheDocument();

    // Navigating to another parent section expands it automatically
    fireEvent.click(screen.getByRole("button", { name: "Go orders" }));
    expect(screen.getByText("Tất cả đơn")).toBeInTheDocument();
    expect(screen.getByText("Chờ giao")).toBeInTheDocument();
  });
});
