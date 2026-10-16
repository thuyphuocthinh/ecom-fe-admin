import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { AdminUIProvider } from "@/context/AdminUIContext";
import { Sidebar } from "./Sidebar";

describe("Sidebar Component", () => {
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
});
