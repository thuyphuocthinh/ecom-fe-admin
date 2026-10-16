import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { session } from "@/libs/api";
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
      } catch {
        if (isMounted) {
          session.clear();
          setUser(null);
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

  const value: AuthContextValue = {
    user,
    isAuthenticated: Boolean(user && user.role === "ADMIN"),
    isLoading,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
