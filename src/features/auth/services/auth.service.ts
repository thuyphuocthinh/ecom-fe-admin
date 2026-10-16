import { api, session } from "@/libs/api";
import type { AdminUser, AuthTokens, LoginCredentials } from "../types/auth.types";

export const authService = {
  /**
   * Submit login credentials directly to Backend API (/api/v1/auth/login)
   * to get real access and refresh tokens.
   */
  async login(credentials: LoginCredentials): Promise<AuthTokens> {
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
  },

  /**
   * Fetch real authenticated user profile directly from Backend API (/api/v1/users/me).
   */
  async getMe(): Promise<AdminUser> {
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
  },

  /**
   * Invalidate session on server and clear local session storage.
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
