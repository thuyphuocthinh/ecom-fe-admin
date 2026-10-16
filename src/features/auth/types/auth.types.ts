export type UserRole = "ADMIN" | "CUSTOMER";

export interface AdminUser {
  id: string;
  role: UserRole;
  email: string;
  displayName?: string | null;
  avatarUrl?: string | null;
  createdAt?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthContextValue {
  user: AdminUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
}
