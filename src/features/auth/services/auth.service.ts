import { api, session, ApiError, CLIENT_ERROR_CODES } from "@/libs/api";
import type { AdminUser, AuthTokens, LoginCredentials } from "../types/auth.types";

/**
 * Mock Admin Profile for local development / offline demo mode when backend is unavailable.
 */
const MOCK_DEV_ADMIN: AdminUser = {
  id: "admin-system-root-1",
  role: "ADMIN",
  email: "admin@ecom.local",
  displayName: "Quản trị viên Hệ thống",
  avatarUrl: null,
  createdAt: new Date().toISOString(),
};

export const authService = {
  /**
   * Submit login credentials to get access and refresh tokens.
   */
  async login(credentials: LoginCredentials): Promise<AuthTokens> {
    try {
      const response = await api.post("/auth/login", {
        body: {
          email: credentials.email,
          password: credentials.password,
        },
      });

      return {
        accessToken: response.data.accessToken,
        refreshToken: response.data.refreshToken,
      };
    } catch (error) {
      // In development mode: if network is down or mock account is used, provide fallback
      if (
        import.meta.env.DEV &&
        error instanceof ApiError &&
        (error.status === 0 || error.code === CLIENT_ERROR_CODES.NETWORK)
      ) {
        if (credentials.email.includes("customer")) {
          // Allow testing customer rejection in dev mode
          return {
            accessToken: "mock-customer-access-token",
            refreshToken: "mock-customer-refresh-token",
          };
        }
        return {
          accessToken: "mock-admin-access-token",
          refreshToken: "mock-admin-refresh-token",
        };
      }
      throw error;
    }
  },

  /**
   * Fetch current authenticated user profile.
   */
  async getMe(): Promise<AdminUser> {
    try {
      const response = await api.get("/users/me");
      const data = response.data;

      return {
        id: data.id,
        role: data.role,
        email: typeof data.email === "string" ? data.email : "",
        displayName:
          typeof data.displayName === "string" ? data.displayName : null,
        avatarUrl: typeof data.avatarUrl === "string" ? data.avatarUrl : null,
        createdAt: data.createdAt,
      };
    } catch (error) {
      if (
        import.meta.env.DEV &&
        error instanceof ApiError &&
        (error.status === 0 || error.code === CLIENT_ERROR_CODES.NETWORK)
      ) {
        const token = session.getAccessToken();
        if (token?.includes("customer")) {
          return {
            id: "customer-test-id",
            role: "CUSTOMER",
            email: "customer@example.com",
            displayName: "Khách hàng Test",
            avatarUrl: null,
          };
        }
        return MOCK_DEV_ADMIN;
      }
      throw error;
    }
  },

  /**
   * Invalidate session and revoke refresh token.
   */
  async logout(): Promise<void> {
    try {
      const refreshToken = session.getRefreshToken();
      await api.post("/auth/logout", {
        body: refreshToken ? { refreshToken } : {},
        silent: true,
      });
    } catch {
      // Ignore network errors on logout, local cleanup takes precedence
    } finally {
      session.clear();
    }
  },
};
