import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import * as AuthContextModule from "@/features/auth/context/AuthContext";
import { AdminUIProvider } from "@/context/AdminUIContext";
import { LoginPage } from "./LoginPage";

const mockNavigate = vi.fn();
vi.mock("react-router", async () => {
  const actual = await vi.importActual("react-router");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe("LoginPage Integration", () => {
  const mockLogin = vi.fn();

  beforeEach(() => {
    vi.restoreAllMocks();
    mockNavigate.mockReset();
    mockLogin.mockReset();

    vi.spyOn(AuthContextModule, "useAuth").mockReturnValue({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      login: mockLogin,
      logout: vi.fn(),
    });
  });

  function renderLoginPage(initialRoute = "/login") {
    return render(
      <AdminUIProvider>
        <MemoryRouter initialEntries={[initialRoute]}>
          <LoginPage />
        </MemoryRouter>
      </AdminUIProvider>
    );
  }

  it("renders login card elements correctly", () => {
    renderLoginPage();

    expect(screen.getByRole("heading", { level: 1, name: /đăng nhập quản trị/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/email quản trị/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^mật khẩu/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /đăng nhập/i })).toBeInTheDocument();
  });

  it("displays validation errors when fields are left blank", async () => {
    const user = userEvent.setup();
    renderLoginPage();

    const submitBtn = screen.getByRole("button", { name: /đăng nhập/i });
    await user.click(submitBtn);

    expect(await screen.findByText("Vui lòng nhập địa chỉ email")).toBeInTheDocument();
    expect(await screen.findByText("Vui lòng nhập mật khẩu")).toBeInTheDocument();
    expect(mockLogin).not.toHaveBeenCalled();
  });

  it("toggles password visibility when button is clicked", async () => {
    const user = userEvent.setup();
    renderLoginPage();

    const passwordInput = screen.getByLabelText(/^mật khẩu$/i);
    expect(passwordInput).toHaveAttribute("type", "password");

    const toggleBtn = screen.getByRole("button", { name: "Hiện mật khẩu" });
    await user.click(toggleBtn);

    expect(passwordInput).toHaveAttribute("type", "text");

    const hideBtn = screen.getByRole("button", { name: "Ẩn mật khẩu" });
    await user.click(hideBtn);

    expect(passwordInput).toHaveAttribute("type", "password");
  });

  it("submits form and navigates to destination on successful login", async () => {
    const user = userEvent.setup();
    mockLogin.mockResolvedValueOnce(undefined);

    renderLoginPage("/login?redirect=%2Forders");

    const emailInput = screen.getByLabelText(/email quản trị/i);
    const passwordInput = screen.getByLabelText(/^mật khẩu$/i);
    const submitBtn = screen.getByRole("button", { name: /đăng nhập/i });

    await user.type(emailInput, "admin@ecom.local");
    await user.type(passwordInput, "securePass123");
    await user.click(submitBtn);

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({
        email: "admin@ecom.local",
        password: "securePass123",
      });
      expect(mockNavigate).toHaveBeenCalledWith("/orders", { replace: true });
    });
  });

  it("shows error alert banner when login fails or role is rejected", async () => {
    const user = userEvent.setup();
    mockLogin.mockRejectedValueOnce(
      new Error("Tài khoản của bạn không có quyền truy cập vào cổng quản trị.")
    );

    renderLoginPage();

    const emailInput = screen.getByLabelText(/email quản trị/i);
    const passwordInput = screen.getByLabelText(/^mật khẩu$/i);
    const submitBtn = screen.getByRole("button", { name: /đăng nhập/i });

    await user.type(emailInput, "customer@example.com");
    await user.type(passwordInput, "password123");
    await user.click(submitBtn);

    const alertBanner = await screen.findByRole("alert");
    expect(alertBanner).toHaveTextContent(
      "Tài khoản của bạn không có quyền truy cập vào cổng quản trị."
    );
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it("requires Turnstile verification before enabling submit and resets on failure", async () => {
    let capturedCallback: ((token: string) => void) | undefined;
    const renderMock = vi.fn((_container: HTMLElement, opts: { callback: (t: string) => void }) => {
      capturedCallback = opts.callback;
      return "admin-widget-1";
    });
    const resetMock = vi.fn();
    const removeMock = vi.fn();

    vi.stubEnv("VITE_TURNSTILE_SITE_KEY", "1x00000000000000000000AA");
    window.turnstile = {
      render: renderMock,
      reset: resetMock,
      remove: removeMock,
    };

    try {
      const user = userEvent.setup();
      mockLogin.mockRejectedValueOnce(new Error("Invalid credentials"));
      renderLoginPage();

      await waitFor(() => {
        expect(renderMock).toHaveBeenCalledWith(
          expect.any(HTMLElement),
          expect.objectContaining({
            sitekey: "1x00000000000000000000AA",
            action: "admin_login",
          })
        );
      });

      const submitBtn = screen.getByRole("button", { name: /đăng nhập/i });
      expect(submitBtn).toBeDisabled();

      await user.type(screen.getByLabelText(/email quản trị/i), "admin@ecom.local");
      await user.type(screen.getByLabelText(/^mật khẩu/i), "securePass123");

      capturedCallback?.("cf-admin-token-123");

      await waitFor(() => {
        expect(submitBtn).toBeEnabled();
      });

      await user.click(submitBtn);

      await waitFor(() => {
        expect(mockLogin).toHaveBeenCalledWith({
          email: "admin@ecom.local",
          password: "securePass123",
          turnstileToken: "cf-admin-token-123",
        });
        expect(resetMock).toHaveBeenCalledWith("admin-widget-1");
      });
    } finally {
      vi.unstubAllEnvs();
      delete window.turnstile;
    }
  });
});
