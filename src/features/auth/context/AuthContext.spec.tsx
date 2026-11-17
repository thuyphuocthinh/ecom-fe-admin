import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { toast } from "sonner";
import { session, ApiError } from "@/libs/api";
import { AuthProvider, useAuth } from "./AuthContext";
import { authService } from "../services/auth.service";
import type { AdminUser } from "../types/auth.types";
import { type ReactNode } from "react";

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    warning: vi.fn(),
    info: vi.fn(),
  },
}));

function createTestWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
  });

  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <AuthProvider>{children}</AuthProvider>
      </QueryClientProvider>
    );
  };
}

describe("Clean Code Auth: useAuth & AuthProvider", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    session.clear();
  });

  const mockAdminUser: AdminUser = {
    id: "admin-uuid-1",
    email: "admin@ecom.local",
    displayName: "Admin System",
    roles: [{ id: "r1", name: "SUPER_ADMIN" }],
    permissions: ["system:roles:read", "system:roles:write"],
  };

  it("initializes as unauthenticated when no token is present", async () => {
    const { result } = renderHook(() => useAuth(), {
      wrapper: createTestWrapper(),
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
      wrapper: createTestWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
      expect(result.current.isAuthenticated).toBe(true);
    });

    expect(result.current.user).toEqual(mockAdminUser);
  });

  it("clears session when getMe returns 403 Forbidden", async () => {
    session.set({
      accessToken: "customer-token",
      refreshToken: "customer-refresh",
    });

    vi.spyOn(authService, "getMe").mockRejectedValueOnce(
      new ApiError({
        status: 403,
        code: "FORBIDDEN_RESOURCE",
        message: "Forbidden",
      })
    );

    const { result } = renderHook(() => useAuth(), {
      wrapper: createTestWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.user).toBeNull();
    expect(session.getAccessToken()).toBeNull();
  });

  it("logs in successfully and updates authenticated state", async () => {
    vi.spyOn(authService, "login").mockResolvedValueOnce({
      accessToken: "new-access-token",
      refreshToken: "new-refresh-token",
    });
    vi.spyOn(authService, "getMe").mockResolvedValueOnce(mockAdminUser);

    const { result } = renderHook(() => useAuth(), {
      wrapper: createTestWrapper(),
    });

    await act(async () => {
      await result.current.login({
        email: "admin@ecom.local",
        password: "securePassword123",
      });
    });

    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(true);
    });

    expect(result.current.user).toEqual(mockAdminUser);
    expect(toast.success).toHaveBeenCalledWith("Đăng nhập thành công!");
  });

  it("rejects login when backend returns 403 Forbidden and clears session", async () => {
    vi.spyOn(authService, "login").mockResolvedValueOnce({
      accessToken: "customer-access-token",
      refreshToken: "customer-refresh-token",
    });
    vi.spyOn(authService, "getMe").mockRejectedValueOnce(
      new ApiError({
        status: 403,
        code: "FORBIDDEN_RESOURCE",
        message: "Forbidden",
      })
    );

    const { result } = renderHook(() => useAuth(), {
      wrapper: createTestWrapper(),
    });

    await expect(
      act(async () => {
        await result.current.login({
          email: "customer@domain.com",
          password: "password123",
        });
      })
    ).rejects.toThrow();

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
      wrapper: createTestWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(true);
    });

    act(() => {
      session.notifyExpired();
    });

    await waitFor(() => {
      expect(result.current.user).toBeNull();
      expect(result.current.isAuthenticated).toBe(false);
    });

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
      wrapper: createTestWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(true);
    });

    await act(async () => {
      await result.current.logout();
    });

    await waitFor(() => {
      expect(result.current.isAuthenticated).toBe(false);
    });

    expect(result.current.user).toBeNull();
    expect(toast.info).toHaveBeenCalledWith("Đã đăng xuất khỏi hệ thống.");
  });
});
