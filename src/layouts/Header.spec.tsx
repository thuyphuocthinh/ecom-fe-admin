import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as AuthContextModule from "@/features/auth/context/AuthContext";
import { AdminUIProvider } from "@/context/AdminUIContext";
import { Header } from "./Header";

describe("Header Component with Admin Auth Profile", () => {
  const mockLogout = vi.fn();
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  beforeEach(() => {
    vi.restoreAllMocks();
    mockLogout.mockReset();

    vi.spyOn(AuthContextModule, "useAuth").mockReturnValue({
      user: {
        id: "admin-1",
        roles: [{ id: "r1", name: "ADMIN" }],
        permissions: [],
        displayName: "Nguyễn Văn Admin",
        email: "nguyenadmin@ecom.local",
        avatarUrl: null,
      },
      isAuthenticated: true,
      isLoading: false,
      login: vi.fn(),
      logout: mockLogout,
    });
  });

  function renderHeader() {
    return render(
      <QueryClientProvider client={queryClient}>
        <AdminUIProvider>
          <MemoryRouter>
            <Header />
          </MemoryRouter>
        </AdminUIProvider>
      </QueryClientProvider>
    );
  }

  it("renders admin initials in avatar trigger", () => {
    renderHeader();

    const avatarBtn = screen.getByRole("button", {
      name: /menu tài khoản quản trị/i,
    });
    expect(avatarBtn).toBeInTheDocument();
    expect(avatarBtn).toHaveTextContent("VA"); // Nguyễn [V]ăn [A]dmin -> VA
  });

  it("opens profile dropdown and displays admin details on click", async () => {
    const user = userEvent.setup();
    renderHeader();

    const avatarBtn = screen.getByRole("button", {
      name: /menu tài khoản quản trị/i,
    });
    await user.click(avatarBtn);

    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(screen.getByText("Nguyễn Văn Admin")).toBeInTheDocument();
    expect(screen.getByText("nguyenadmin@ecom.local")).toBeInTheDocument();
    expect(screen.getByText("ADMIN")).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: /đổi mật khẩu/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: /đăng xuất/i })
    ).toBeInTheDocument();
  });

  it("opens ChangePasswordDialog when Đổi mật khẩu button is clicked", async () => {
    const user = userEvent.setup();
    renderHeader();

    const avatarBtn = screen.getByRole("button", {
      name: /menu tài khoản quản trị/i,
    });
    await user.click(avatarBtn);

    const changePasswordBtn = screen.getByRole("menuitem", {
      name: /đổi mật khẩu/i,
    });
    await user.click(changePasswordBtn);

    expect(screen.getByText("Đổi mật khẩu cá nhân")).toBeInTheDocument();
  });

  it("calls logout when Đăng xuất button is clicked", async () => {
    const user = userEvent.setup();
    renderHeader();

    const avatarBtn = screen.getByRole("button", {
      name: /menu tài khoản quản trị/i,
    });
    await user.click(avatarBtn);

    const logoutBtn = screen.getByRole("menuitem", { name: /đăng xuất/i });
    await user.click(logoutBtn);

    expect(mockLogout).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("renders interactive NotificationBell without requiring SocketProvider", async () => {
    const user = userEvent.setup();
    renderHeader();

    const bellButton = screen.getByRole("button", { name: /thông báo/i });
    expect(bellButton).toBeInTheDocument();

    await user.click(bellButton);
    expect(
      screen.getByRole("dialog", { name: "Hộp thông báo quản trị" }),
    ).toBeInTheDocument();
  });
});
