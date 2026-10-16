import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { session, ApiError } from "@/libs/api";
import type {
  AdminUser,
  AuthContextValue,
  LoginCredentials,
} from "../types/auth.types";
import { authService } from "../services/auth.service";

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Initial session restoration on app boot
  useEffect(() => {
    let isMounted = true;

    async function initSession() {
      const accessToken = session.getAccessToken();
      if (!accessToken) {
        if (isMounted) setIsLoading(false);
        return;
      }

      try {
        const me = await authService.getMe();
        if (!isMounted) return;

        if (me.role !== "ADMIN") {
          session.clear();
          setUser(null);
          toast.error("Tài khoản của bạn không có quyền truy cập cổng quản trị.");
        } else {
          setUser(me);
        }
      } catch (error) {
        if (isMounted) {
          // Only invalidate session if authentication is explicitly rejected (401/403)
          // Preserves session during transient network failures or 5xx temporary server drops
          const isExplicitAuthFailure =
            error instanceof ApiError &&
            (error.status === 401 || error.status === 403);

          if (isExplicitAuthFailure) {
            session.clear();
            setUser(null);
          } else {
            console.warn("Phiên làm việc tạm thời không thể xác thực qua máy chủ:", error);
          }
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    initSession();

    return () => {
      isMounted = false;
    };
  }, []);

  // Listen for session expiry from API client token refresher
  useEffect(() => {
    const unsubscribe = session.onExpired(() => {
      setUser(null);
      toast.warning("Phiên làm việc đã hết hạn. Vui lòng đăng nhập lại.");
    });
    return unsubscribe;
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    // 1. Exchange credentials for tokens
    const tokens = await authService.login(credentials);
    session.set(tokens);

    // 2. Fetch authenticated user profile
    try {
      const me = await authService.getMe();

      // 3. Strict Admin Role Check
      if (me.role !== "ADMIN") {
        session.clear();
        setUser(null);
        throw new Error(
          "Tài khoản của bạn không có quyền truy cập vào cổng quản trị."
        );
      }

      setUser(me);
      toast.success("Đăng nhập thành công!");
    } catch (error) {
      session.clear();
      setUser(null);
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
      toast.info("Đã đăng xuất khỏi hệ thống.");
    }
  }, []);

  // Memoize context value to prevent unnecessary re-renders across all consumer components
  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user && user.role === "ADMIN"),
      isLoading,
      login,
      logout,
    }),
    [user, isLoading, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
