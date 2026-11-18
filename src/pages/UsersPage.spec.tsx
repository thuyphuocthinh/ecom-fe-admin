import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { BrowserRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as UsePermissionModule from "@/hooks/usePermission";
import { UsersPage } from "./UsersPage";
import { userService } from "@/features/users";
import type { User } from "@/features/users/types/user.types";
import { pagedOf } from "@/test-utils/paged";

const MOCK_USERS: User[] = [
  {
    id: "usr-000",
    name: "Quản trị viên",
    email: "admin@ecom.com",
    phone: "0900 000 001",
    role: "ADMIN",
    status: "ACTIVE",
    orderCount: 0,
    createdAt: "2026-03-20T08:00:00.000Z",
  },
  {
    id: "usr-001",
    name: "Nguyễn Văn An",
    email: "an.nguyen11@gmail.com",
    phone: "0901 234 567",
    role: "CUSTOMER",
    status: "ACTIVE",
    orderCount: 3,
    createdAt: "2026-08-15T09:30:00.000Z",
  },
  {
    id: "usr-004",
    name: "Phạm Minh Đức",
    email: "duc.pham14@gmail.com",
    phone: "0934 112 233",
    role: "CUSTOMER",
    status: "SUSPENDED",
    orderCount: 1,
    createdAt: "2026-09-18T16:45:00.000Z",
  },
];

function renderWithProviders() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <UsersPage />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

describe("UsersPage Integration", () => {
  beforeEach(() => {
    window.history.pushState({}, "", "/");
    vi.restoreAllMocks();
    vi.spyOn(UsePermissionModule, "usePermission").mockReturnValue({
      hasPermission: vi.fn().mockReturnValue(true),
      hasAllPermissions: vi.fn().mockReturnValue(true),
      isSuperAdmin: true,
      roles: [{ id: "r1", name: "SUPER_ADMIN" }],
      permissions: [],
    });
    vi.spyOn(userService, "getUsers").mockImplementation(async (filters) => {
      let list = [...MOCK_USERS];
      if (filters?.status) {
        list = list.filter((u) => u.status === filters.status);
      }
      if (filters?.query) {
        const q = filters.query.toLowerCase();
        list = list.filter(
          (u) =>
            u.name.toLowerCase().includes(q) ||
            u.email.toLowerCase().includes(q) ||
            u.phone.includes(q)
        );
      }
      return pagedOf(list);
    });

    vi.spyOn(userService, "suspendUser").mockImplementation(async (id) => {
      const u = MOCK_USERS.find((x) => x.id === id);
      if (!u) throw new Error("Not found");
      if (u.role === "ADMIN") throw new Error("Tài khoản quản trị viên không thể bị khóa.");
      return { ...u, status: "SUSPENDED" };
    });

    vi.spyOn(userService, "reinstateUser").mockImplementation(async (id) => {
      const u = MOCK_USERS.find((x) => x.id === id);
      if (!u) throw new Error("Not found");
      return { ...u, status: "ACTIVE" };
    });
  });

  it("renders page header, status tabs, and user rows", async () => {
    renderWithProviders();

    expect(
      screen.getByRole("heading", { name: "Khách hàng & Khóa tài khoản", level: 1 })
    ).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Tất cả/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Hoạt động/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Bị khóa/i })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("admin@ecom.com")).toBeInTheDocument();
      expect(screen.getByText("Nguyễn Văn An")).toBeInTheDocument();
      expect(screen.getByText("Phạm Minh Đức")).toBeInTheDocument();
    });
  });

  it("filters users by search input", async () => {
    renderWithProviders();

    await waitFor(() => {
      expect(screen.getByText("Nguyễn Văn An")).toBeInTheDocument();
    });

    const searchInput = screen.getByLabelText("Tìm kiếm người dùng");
    fireEvent.change(searchInput, { target: { value: "Phạm Minh Đức" } });

    await waitFor(() => {
      expect(screen.getByText("Phạm Minh Đức")).toBeInTheDocument();
      expect(screen.queryByText("Nguyễn Văn An")).not.toBeInTheDocument();
    });
  });

  it("enforces Admin Protection Guard: does not allow suspending Admin user", async () => {
    const user = userEvent.setup();
    renderWithProviders();

    await waitFor(() => {
      expect(screen.getByText("admin@ecom.com")).toBeInTheDocument();
    });

    // Click action button for Admin
    const adminActionBtn = screen.getByRole("button", {
      name: "Thao tác cho Quản trị viên",
    });
    await user.click(adminActionBtn);

    // Expect "Không thể khóa Admin" note and NO "Khóa tài khoản" button
    expect(screen.getByText("Không thể khóa Admin")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /khóa tài khoản/i })).not.toBeInTheDocument();
  });

  it("opens confirmation dialog and suspends a customer account", async () => {
    const user = userEvent.setup();
    renderWithProviders();

    await waitFor(() => {
      expect(screen.getByText("an.nguyen11@gmail.com")).toBeInTheDocument();
    });

    // Click action button for customer
    const userActionBtn = screen.getByRole("button", {
      name: "Thao tác cho Nguyễn Văn An",
    });
    await user.click(userActionBtn);

    // Click "Khóa tài khoản" from menu
    const suspendMenuBtn = screen.getByRole("button", { name: "Khóa tài khoản" });
    await user.click(suspendMenuBtn);

    // Confirm dialog is visible
    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(
      screen.getByText(/họ sẽ bị đăng xuất khỏi mọi thiết bị/i)
    ).toBeInTheDocument();

    // Click confirm in modal dialog
    const modalConfirmBtn = screen.getAllByRole("button", {
      name: /khóa tài khoản/i,
    }).find((btn) => dialog.contains(btn))!;
    await user.click(modalConfirmBtn);

    await waitFor(() => {
      expect(userService.suspendUser).toHaveBeenCalledWith("usr-001");
    });
  });

  it("reinstates a suspended customer account directly from menu", async () => {
    const user = userEvent.setup();
    renderWithProviders();

    await waitFor(() => {
      expect(screen.getByText("Phạm Minh Đức")).toBeInTheDocument();
    });

    const userActionBtn = screen.getByRole("button", {
      name: "Thao tác cho Phạm Minh Đức",
    });
    await user.click(userActionBtn);

    const reinstateBtn = screen.getByRole("button", { name: /mở khóa tài khoản/i });
    await user.click(reinstateBtn);

    await waitFor(() => {
      expect(userService.reinstateUser).toHaveBeenCalledWith("usr-004");
    });
  });

  it("hides suspend and reinstate buttons when user lacks users:suspend permission (e.g. CUSTOMER_SUPPORT)", async () => {
    vi.spyOn(UsePermissionModule, "usePermission").mockReturnValue({
      hasPermission: vi.fn((perm) => perm === "users:read"),
      hasAllPermissions: vi.fn().mockReturnValue(false),
      isSuperAdmin: false,
      roles: [{ id: "r-cs", name: "CUSTOMER_SUPPORT" }],
      permissions: ["users:read"],
    });

    const user = userEvent.setup();
    renderWithProviders();

    await waitFor(() => {
      expect(screen.getByText("Nguyễn Văn An")).toBeInTheDocument();
    });

    const userActionBtn = screen.getByRole("button", {
      name: "Thao tác cho Nguyễn Văn An",
    });
    await user.click(userActionBtn);

    expect(screen.queryByRole("button", { name: "Khóa tài khoản" })).not.toBeInTheDocument();
  });
});
