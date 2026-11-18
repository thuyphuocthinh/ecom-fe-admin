import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { UserDetailDrawer } from "./UserDetailDrawer";
import type { AdminUserDetail } from "../types/user.types";
import * as usersHooks from "../hooks/useUsersQuery";

vi.mock("../hooks/useUsersQuery", () => ({
  useUserDetailQuery: vi.fn(),
}));

vi.mock("@/hooks/usePermission", () => ({
  usePermission: () => ({ hasPermission: () => true }),
}));

const mockCustomer: AdminUserDetail = {
  id: "usr-001",
  name: "Trần Văn Khách",
  displayName: "Trần Khách",
  email: "khach@example.com",
  phone: "0901 111 222",
  avatarUrl: "https://example.com/avatar.jpg",
  role: "CUSTOMER",
  status: "ACTIVE",
  createdAt: "2026-01-15T08:00:00.000Z",
  updatedAt: "2026-01-15T08:00:00.000Z",
  totalSpent: 3500000,
  orderCount: 5,
  activeSessions: [],
  addresses: [
    {
      id: "addr-1",
      recipientName: "Trần Văn Khách",
      phone: "0901 111 222",
      street: "123 Hoàng Cầu",
      wardName: "Ô Chợ Dừa",
      provinceName: "Hà Nội",
      isDefault: true,
    },
  ],
  recentOrders: [
    {
      id: "ord-888",
      shortCode: "888",
      total: 750000,
      status: "DELIVERED",
      createdAt: "2026-10-10T14:00:00.000Z",
    },
  ],
};

const mockAdminUser: AdminUserDetail = {
  ...mockCustomer,
  id: "usr-admin",
  name: "Quản trị viên Hệ thống",
  email: "admin@shop.vn",
  role: "ADMIN",
};

const mockSuspendedCustomer: AdminUserDetail = {
  ...mockCustomer,
  id: "usr-locked",
  status: "SUSPENDED",
};

describe("UserDetailDrawer Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns null when isOpen is false or userId is null", () => {
    vi.spyOn(usersHooks, "useUserDetailQuery").mockReturnValue({
      data: mockCustomer,
      isLoading: false,
    } as any);

    const { container, rerender } = render(
      <UserDetailDrawer
        isOpen={false}
        userId="usr-001"
        onClose={vi.fn()}
      />
    );
    expect(container.firstChild).toBeNull();

    rerender(
      <UserDetailDrawer
        isOpen={true}
        userId={null}
        onClose={vi.fn()}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders user information, address book, KPIs and recent orders", () => {
    vi.spyOn(usersHooks, "useUserDetailQuery").mockReturnValue({
      data: mockCustomer,
      isLoading: false,
    } as any);

    render(
      <UserDetailDrawer
        isOpen={true}
        userId="usr-001"
        onClose={vi.fn()}
      />
    );

    expect(screen.getByRole("heading", { name: "Chi tiết người dùng" })).toBeInTheDocument();
    expect(screen.getAllByText("Trần Văn Khách").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("khach@example.com").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("0901 111 222").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/123 Hoàng Cầu, Ô Chợ Dừa, Hà Nội/i)).toBeInTheDocument();
    expect(screen.getByText("#888")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /khóa tài khoản/i })).toBeInTheDocument();
  });

  it("protects ADMIN users by not rendering suspend button and showing warning text", () => {
    vi.spyOn(usersHooks, "useUserDetailQuery").mockReturnValue({
      data: mockAdminUser,
      isLoading: false,
    } as any);

    render(
      <UserDetailDrawer
        isOpen={true}
        userId="usr-admin"
        onClose={vi.fn()}
      />
    );

    expect(screen.queryByRole("button", { name: /khóa tài khoản/i })).not.toBeInTheDocument();
    expect(screen.getByText(/Tài khoản Quản trị viên được bảo vệ/i)).toBeInTheDocument();
  });

  it("renders reinstate button for SUSPENDED customer", async () => {
    const user = userEvent.setup();
    const handleReinstate = vi.fn();

    vi.spyOn(usersHooks, "useUserDetailQuery").mockReturnValue({
      data: mockSuspendedCustomer,
      isLoading: false,
    } as any);

    render(
      <UserDetailDrawer
        isOpen={true}
        userId="usr-locked"
        onClose={vi.fn()}
        onReinstate={handleReinstate}
      />
    );

    const reinstateBtn = screen.getByRole("button", { name: /mở khóa tài khoản/i });
    expect(reinstateBtn).toBeInTheDocument();
    await user.click(reinstateBtn);
    expect(handleReinstate).toHaveBeenCalledWith(mockSuspendedCustomer);
  });

  it("triggers onViewOrderDetail when clicking Mở đơn button", async () => {
    const user = userEvent.setup();
    const handleViewOrderDetail = vi.fn();

    vi.spyOn(usersHooks, "useUserDetailQuery").mockReturnValue({
      data: mockCustomer,
      isLoading: false,
    } as any);

    render(
      <UserDetailDrawer
        isOpen={true}
        userId="usr-001"
        onClose={vi.fn()}
        onViewOrderDetail={handleViewOrderDetail}
      />
    );

    const openOrderBtn = screen.getByRole("button", { name: /mở đơn/i });
    await user.click(openOrderBtn);
    expect(handleViewOrderDetail).toHaveBeenCalledWith("ord-888");
  });

  it("closes drawer on close button click or Escape key", async () => {
    const user = userEvent.setup();
    const handleClose = vi.fn();

    vi.spyOn(usersHooks, "useUserDetailQuery").mockReturnValue({
      data: mockCustomer,
      isLoading: false,
    } as any);

    render(
      <UserDetailDrawer
        isOpen={true}
        userId="usr-001"
        onClose={handleClose}
      />
    );

    const closeBtn = screen.getByRole("button", { name: "Đóng" });
    await user.click(closeBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: "Escape" });
    expect(handleClose).toHaveBeenCalledTimes(2);
  });
});
