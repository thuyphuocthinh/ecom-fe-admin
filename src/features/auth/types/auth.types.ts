export interface RoleSummary {
  id: string;
  code?: string;
  name: string;
}

export interface AdminUser {
  id: string;
  email: string;
  displayName?: string | null;
  avatarUrl?: string | null;
  roles: RoleSummary[];
  permissions: string[];
  createdAt?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
  turnstileToken?: string;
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
  isLoggingIn?: boolean;
  isLoggingOut?: boolean;
}
