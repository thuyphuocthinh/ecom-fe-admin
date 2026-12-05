import { describe, it, expect, vi, beforeEach } from "vitest";
import { api, session, ApiError, CLIENT_ERROR_CODES } from "@/libs/api";
import { authService } from "./auth.service";

describe("authService", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    session.clear();
  });

  describe("login", () => {
    it("returns tokens when API call succeeds", async () => {
      const mockTokens = {
        accessToken: "test-access-token",
        refreshToken: "test-refresh-token",
      };

      vi.spyOn(api, "post").mockResolvedValueOnce({
        data: mockTokens,
        replayed: false,
      });

      const result = await authService.login({
        email: "admin@ecom.local",
        password: "Admin#Secure2026!",
      });

      expect(result).toEqual(mockTokens);
      expect(api.post).toHaveBeenCalledWith("/admin/auth/login", {
        body: {
          email: "admin@ecom.local",
          password: "Admin#Secure2026!",
        },
      });
    });

    it("forwards turnstileToken when provided", async () => {
      const mockTokens = {
        accessToken: "admin-access-token",
        refreshToken: "admin-refresh-token",
      };
      vi.spyOn(api, "post").mockResolvedValueOnce({
        data: mockTokens,
        replayed: false,
      });

      const result = await authService.login({
        email: "admin@ecom.local",
        password: "Admin#Secure2026!",
        turnstileToken: "cf-admin-token",
      });

      expect(result).toEqual(mockTokens);
      expect(api.post).toHaveBeenCalledWith("/admin/auth/login", {
        body: {
          email: "admin@ecom.local",
          password: "Admin#Secure2026!",
        },
        turnstileToken: "cf-admin-token",
      });
    });

    it("throws ApiError if backend returns 401 Invalid Credentials", async () => {
      vi.spyOn(api, "post").mockRejectedValueOnce(
        new ApiError({
          status: 401,
          code: "AUTH-001",
          message: "Email hoặc mật khẩu không chính xác",
        })
      );

      await expect(
        authService.login({
          email: "admin@ecom.local",
          password: "wrongPassword",
        })
      ).rejects.toThrow("Email hoặc mật khẩu không chính xác");
    });

    it("throws network error directly without mock fallback", async () => {
      vi.spyOn(api, "post").mockRejectedValueOnce(
        new ApiError({
          status: 0,
          code: CLIENT_ERROR_CODES.NETWORK,
          message: "Could not reach the server",
        })
      );

      await expect(
        authService.login({
          email: "admin@ecom.local",
          password: "password123",
        })
      ).rejects.toThrow("Could not reach the server");
    });
  });

  describe("getMe", () => {
    it("returns formatted AdminUser when API call succeeds", async () => {
      vi.spyOn(api, "get").mockResolvedValueOnce({
        data: {
          id: "admin-1",
          email: "superadmin@ecom.local",
          displayName: "Super Admin",
          avatarUrl: "https://example.com/avatar.png",
          roles: [{ id: "role-1", name: "SUPER_ADMIN" }],
          permissions: ["system:manage", "catalog:read"],
          createdAt: "2026-01-01T00:00:00Z",
        },
        replayed: false,
      });

      const me = await authService.getMe();

      expect(api.get).toHaveBeenCalledWith("/admin/users/me");
      expect(me).toEqual({
        id: "admin-1",
        email: "superadmin@ecom.local",
        displayName: "Super Admin",
        avatarUrl: "https://example.com/avatar.png",
        roles: [{ id: "role-1", name: "SUPER_ADMIN" }],
        permissions: ["system:manage", "catalog:read"],
        createdAt: "2026-01-01T00:00:00Z",
      });
    });

    it("throws error when API fails without returning mock admin", async () => {
      vi.spyOn(api, "get").mockRejectedValueOnce(
        new ApiError({
          status: 401,
          code: "AUTH-002",
          message: "Token has expired",
        })
      );

      await expect(authService.getMe()).rejects.toThrow("Token has expired");
    });
  });

  describe("logout", () => {
    it("clears session and sends logout request", async () => {
      session.set({
        accessToken: "some-token",
        refreshToken: "some-refresh",
      });

      const postSpy = vi.spyOn(api, "post").mockResolvedValueOnce({
        data: null,
        replayed: false,
      });

      await authService.logout();

      expect(postSpy).toHaveBeenCalledWith("/auth/logout", {
        body: { refreshToken: "some-refresh" },
        silent: true,
      });
      expect(session.getAccessToken()).toBeNull();
      expect(session.getRefreshToken()).toBeNull();
    });
  });

  describe("changePassword", () => {
    it("gửi request tới /admin/auth/change-password với body payload", async () => {
      const postSpy = vi.spyOn(api, "post").mockResolvedValueOnce({
        data: null,
        replayed: false,
      });

      await authService.changePassword({
        currentPassword: "old-secret-password",
        newPassword: "new-secret-password",
      });

      expect(postSpy).toHaveBeenCalledWith("/admin/auth/change-password", {
        body: {
          currentPassword: "old-secret-password",
          newPassword: "new-secret-password",
        },
      });
    });
  });
});
