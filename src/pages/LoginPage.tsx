import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useSearchParams } from "react-router";
import { Button, Input } from "@/components/ui";
import { Icon } from "@/components/common/Icon";
import { TurnstileWidget } from "@/components/common/TurnstileWidget";
import { useAdminUI } from "@/context/AdminUIContext";
import { useAuth } from "@/features/auth/context/AuthContext";
import { useTurnstile } from "@/features/auth/hooks/useTurnstile";
import {
  loginSchema,
  type LoginFormValues,
} from "@/features/auth/schemas/login.schema";
import { ApiError } from "@/libs/api";

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  const { theme, setTheme } = useAdminUI();
  const turnstile = useTurnstile();

  const [authError, setAuthError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const rawRedirect = searchParams.get("redirect") || "/";
  const redirectTarget = rawRedirect.startsWith("/login") ? "/" : rawRedirect;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setAuthError(null);
    try {
      await login({
        ...values,
        ...(turnstile.isEnabled ? { turnstileToken: turnstile.token } : {}),
      });
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      turnstile.reset();
      if (err instanceof ApiError) {
        setAuthError(err.userMessage || "Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.");
      } else if (err instanceof Error) {
        setAuthError(err.message);
      } else {
        setAuthError("Đã xảy ra lỗi không xác định. Vui lòng thử lại sau.");
      }
    }
  };

  const handleToggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <div className="min-h-screen w-full flex flex-col justify-between bg-[var(--bg)] text-[var(--fg)] p-4 sm:p-6 transition-colors">
      {/* Top bar with Theme toggle */}
      <div className="w-full max-w-5xl mx-auto flex items-center justify-between py-2">
        <div className="flex items-center gap-2 font-semibold text-sm tracking-tight text-[var(--fg)]">
          <div className="w-6 h-6 rounded-md bg-[var(--accent)] text-white flex items-center justify-center font-bold text-xs shadow-xs">
            E
          </div>
          <span>Ecom Admin</span>
        </div>

        <button
          type="button"
          onClick={handleToggleTheme}
          title={theme === "dark" ? "Chuyển sang giao diện Sáng" : "Chuyển sang giao diện Tối"}
          className="inline-flex items-center justify-center w-8 h-8 rounded-md text-[var(--muted)] hover:bg-[var(--subtle)] hover:text-[var(--fg)] cursor-pointer transition-colors"
        >
          {theme === "dark" ? (
            <Icon name="sun" className="w-4 h-4 text-amber-400" />
          ) : (
            <Icon name="moon" className="w-4 h-4 text-slate-700" />
          )}
        </button>
      </div>

      {/* Center Auth Card */}
      <div className="w-full max-w-[420px] mx-auto my-auto">
        <div className="bg-[var(--surface)] border border-[var(--line-strong)] rounded-2xl p-6 sm:p-8 shadow-xl">
          {/* Card Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[var(--accent)] text-white font-black text-xl mb-3 shadow-md">
              E
            </div>
            <h1 className="text-xl font-bold tracking-tight text-[var(--fg)]">
              Đăng nhập Quản trị
            </h1>
            <p className="text-xs text-[var(--muted)] mt-1">
              Nhập tài khoản quản trị viên để truy cập bảng điều khiển
            </p>
          </div>

          {/* Error Banner */}
          {authError && (
            <div
              role="alert"
              className="mb-5 p-3 rounded-lg bg-[var(--bad-bg)] border border-[var(--bad)] text-[var(--bad)] text-xs flex items-start gap-2.5 animate-in fade-in duration-200"
            >
              <Icon name="alert-circle" className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="leading-relaxed font-medium">{authError}</div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <div>
              <Input
                label="Email quản trị"
                type="email"
                id="admin-email"
                placeholder="admin@ecom.local"
                autoComplete="email"
                autoFocus
                disabled={isSubmitting}
                error={errors.email?.message}
                {...register("email")}
              />
            </div>

            <div className="space-y-1">
              <div className="relative">
                <Input
                  label="Mật khẩu"
                  type={showPassword ? "text" : "password"}
                  id="admin-password"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  disabled={isSubmitting}
                  error={errors.password?.message}
                  {...register("password")}
                />
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  className="absolute right-2.5 top-[27px] text-[var(--muted)] hover:text-[var(--fg)] text-xs font-medium cursor-pointer transition-colors"
                >
                  {showPassword ? "Ẩn" : "Hiện"}
                </button>
              </div>
            </div>

            {turnstile.isEnabled && (
              <TurnstileWidget
                siteKey={turnstile.siteKey}
                action="admin_login"
                resetKey={turnstile.resetKey}
                theme={theme === "dark" ? "dark" : "light"}
                onVerify={turnstile.onVerify}
                onExpire={turnstile.onExpireOrError}
                onError={turnstile.onExpireOrError}
              />
            )}

            <Button
              type="submit"
              variant="primary"
              loading={isSubmitting}
              disabled={!turnstile.isReady}
              className="w-full h-9 text-sm font-medium mt-2 shadow-xs"
            >
              {isSubmitting ? "Đang xác thực..." : "Đăng nhập"}
            </Button>
          </form>

          {/* Quick Helper for Developers / Admins */}
          <div className="mt-6 pt-5 border-t border-[var(--line)] text-center">
            <p className="text-[11px] text-[var(--muted)] leading-relaxed">
              Dành riêng cho Quản trị viên và Điều hành viên. Khách hàng thông thường vui lòng truy cập cổng mua sắm.
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="w-full max-w-5xl mx-auto text-center py-3 text-xs text-[var(--muted)]">
        &copy; {new Date().getFullYear()} Ecom Admin Portal. Bảo mật cấp cao.
      </div>
    </div>
  );
}

export default LoginPage;
