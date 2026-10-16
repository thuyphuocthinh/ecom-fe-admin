import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { toast } from "sonner";
import { session } from "@/libs/api";
import { AuthProvider, useAuth } from "./AuthContext";
import { authService } from "../services/auth.service";
import type { AdminUser } from "../types/auth.types";

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    warning: vi.fn(),
    info: vi.fn(),
  },
}));

describe("AuthContext & AuthProvider", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    session.clear();
  });

  const mockAdminUser: AdminUser = {
    id: "admin-uuid-1",
    role: "ADMIN",
    email: "admin@ecom.local",
    displayName: "Admin System",
  };

  it("initializes as unauthenticated when no token is present", async () => {
    const { result } = renderHook(() => useAuth(), {
      wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.user).toBeNull();
  });

  it("restores admin session on boot when valid token exists", async () => {
    session.set({
      accessToken: "existing-valid-access",
      refreshToken: "existing-valid-refresh",
    });

    vi.spyOn(authService, "getMe").mockResolvedValueOnce(mockAdminUser);

    const { result } = renderHook(() => useAuth(), {
      wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.user).toEqual(mockAdminUser);
  });

  it("clears session if stored token belongs to a CUSTOMER role", async () => {
    session.set({
      accessToken: "customer-token",
      refreshToken: "customer-refresh",
    });

    vi.spyOn(authService, "getMe").mockResolvedValueOnce({
      id: "cust-1",
      role: "CUSTOMER",
      email: "buyer@example.com",
    });

    const { result } = renderHook(() => useAuth(), {
      wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.user).toBeNull();
    expect(session.getAccessToken()).toBeNull();
    expect(toast.error).toHaveBeenCalledWith(
      "Tài khoản của bạn không có quyền truy cập cổng quản trị."
    );
  });

  it("logs in successfully and updates authenticated state", async () => {
    vi.spyOn(authService, "login").mockResolvedValueOnce({
      accessToken: "new-access-token",
      refreshToken: "new-refresh-token",
    });
    vi.spyOn(authService, "getMe").mockResolvedValueOnce(mockAdminUser);

    const { result } = renderHook(() => useAuth(), {
      wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await act(async () => {
      await result.current.login({
        email: "admin@ecom.local",
        password: "securePassword123",
      });
    });

    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.user).toEqual(mockAdminUser);
    expect(toast.success).toHaveBeenCalledWith("Đăng nhập thành công!");
  });

  it("rejects login when user has CUSTOMER role and clears session", async () => {
    vi.spyOn(authService, "login").mockResolvedValueOnce({
      accessToken: "customer-access-token",
      refreshToken: "customer-refresh-token",
    });
    vi.spyOn(authService, "getMe").mockResolvedValueOnce({
      id: "cust-9",
      role: "CUSTOMER",
      email: "customer@domain.com",
    });

    const { result } = renderHook(() => useAuth(), {
      wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    await expect(
      act(async () => {
        await result.current.login({
          email: "customer@domain.com",
          password: "password123",
        });
      })
    ).rejects.toThrow(
      "Tài khoản của bạn không có quyền truy cập vào cổng quản trị."
    );

    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.user).toBeNull();
    expect(session.getAccessToken()).toBeNull();
  });

  it("clears user and displays warning toast when session expires", async () => {
    session.set({
      accessToken: "admin-token",
      refreshToken: "admin-refresh",
    });
    vi.spyOn(authService, "getMe").mockResolvedValueOnce(mockAdminUser);

    const { result } = renderHook(() => useAuth(), {
      wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
    });

    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(true);
    });

    // Simulate session expiry event triggered by client token renewal failure
    act(() => {
      session.notifyExpired();
    });

    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
    expect(toast.warning).toHaveBeenCalledWith(
      "Phiên làm việc đã hết hạn. Vui lòng đăng nhập lại."
    );
  });

  it("logs out and clears user state and session tokens", async () => {
    session.set({
      accessToken: "admin-token",
      refreshToken: "admin-refresh",
    });
    vi.spyOn(authService, "getMe").mockResolvedValueOnce(mockAdminUser);
    vi.spyOn(authService, "logout").mockResolvedValueOnce(undefined);

    const { result } = renderHook(() => useAuth(), {
      wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
    });

    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(true);
    });

    await act(async () => {
      await result.current.logout();
    });

    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.user).toBeNull();
    expect(toast.info).toHaveBeenCalledWith("Đã đăng xuất khỏi hệ thống.");
  });
});
