import { api, session } from "@/libs/api";
import type { AdminUser, AuthTokens, LoginCredentials } from "../types/auth.types";

export const authService = {
  /**
   * Submit login credentials to Admin Backoffice endpoint (/api/v1/admin/auth/login)
   * to get real access and refresh tokens.
   */
  async login(credentials: LoginCredentials): Promise<AuthTokens> {
    const response = await api.post("/admin/auth/login", {
      body: {
        email: credentials.email,
        password: credentials.password,
      },
      ...(credentials.turnstileToken
        ? { turnstileToken: credentials.turnstileToken }
        : {}),
    });

    return {
      accessToken: response.data.accessToken,
      refreshToken: response.data.refreshToken,
    };
  },

  /**
   * Fetch real authenticated admin profile directly from Backend API (/api/v1/admin/users/me).
   */
  async getMe(): Promise<AdminUser> {
    const response = await (api.get as any)("/admin/users/me");
    const data = (response?.data ?? {}) as Record<string, any>;

    return {
      id: data.id,
      email: typeof data.email === "string" ? data.email : "",
      displayName:
        typeof data.displayName === "string" ? data.displayName : null,
      avatarUrl: typeof data.avatarUrl === "string" ? data.avatarUrl : null,
      roles: Array.isArray(data.roles) ? data.roles : [],
      permissions: Array.isArray(data.permissions) ? data.permissions : [],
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

  /**
   * Change password for logged-in admin / staff account.
   */
  async changePassword(payload: {
    currentPassword: string;
    newPassword: string;
  }): Promise<void> {
    await (api.post as any)("/admin/auth/change-password", {
      body: payload,
    });
  },
};
