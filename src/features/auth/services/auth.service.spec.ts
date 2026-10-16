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
        password: "securePassword123",
      });

      expect(result).toEqual(mockTokens);
      expect(api.post).toHaveBeenCalledWith("/auth/login", {
        body: {
          email: "admin@ecom.local",
          password: "securePassword123",
        },
      });
    });

    it("falls back to mock admin tokens when network is unreachable in dev mode", async () => {
      vi.spyOn(api, "post").mockRejectedValueOnce(
        new ApiError({
          status: 0,
          code: CLIENT_ERROR_CODES.NETWORK,
          message: "Could not reach the server",
        })
      );

      const result = await authService.login({
        email: "admin@ecom.local",
        password: "securePassword123",
      });

      expect(result.accessToken).toBe("mock-admin-access-token");
      expect(result.refreshToken).toBe("mock-admin-refresh-token");
    });

    it("falls back to mock customer tokens when customer email is used during network failure", async () => {
      vi.spyOn(api, "post").mockRejectedValueOnce(
        new ApiError({
          status: 0,
          code: CLIENT_ERROR_CODES.NETWORK,
          message: "Could not reach the server",
        })
      );

      const result = await authService.login({
        email: "customer@example.com",
        password: "securePassword123",
      });

      expect(result.accessToken).toBe("mock-customer-access-token");
      expect(result.refreshToken).toBe("mock-customer-refresh-token");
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
  });

  describe("getMe", () => {
    it("returns formatted AdminUser when API call succeeds", async () => {
      vi.spyOn(api, "get").mockResolvedValueOnce({
        data: {
          id: "admin-1",
          role: "ADMIN",
          email: "superadmin@ecom.local",
          displayName: "Super Admin",
          avatarUrl: "https://example.com/avatar.png",
          createdAt: "2026-01-01T00:00:00Z",
          hasPassword: true,
          googleLinked: false,
        },
        replayed: false,
      });

      const me = await authService.getMe();

      expect(me).toEqual({
        id: "admin-1",
        role: "ADMIN",
        email: "superadmin@ecom.local",
        displayName: "Super Admin",
        avatarUrl: "https://example.com/avatar.png",
        createdAt: "2026-01-01T00:00:00Z",
      });
    });

    it("returns fallback dev admin profile if network fails", async () => {
      vi.spyOn(api, "get").mockRejectedValueOnce(
        new ApiError({
          status: 0,
          code: CLIENT_ERROR_CODES.NETWORK,
          message: "Server unreachable",
        })
      );

      const me = await authService.getMe();
      expect(me.role).toBe("ADMIN");
      expect(me.email).toBe("admin@ecom.local");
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
});
