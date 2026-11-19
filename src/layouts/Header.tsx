import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router";
import { Icon } from "@/components/common/Icon";
import { Badge, Button } from "@/components/ui";
import { useAdminUI } from "@/context/AdminUIContext";
import { useCommandPalette } from "@/context/CommandPaletteContext";
import { useAuth } from "@/features/auth/context/AuthContext";
import { ChangePasswordDialog } from "@/features/auth";
import { Breadcrumbs } from "./Breadcrumbs";

export function Header() {
  const navigate = useNavigate();
  const { toggleSidebar, isCollapsed, theme, setTheme } = useAdminUI();
  const { toggleCmd } = useCommandPalette();
  const { user, logout } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  const handleToggleTheme = () => {
    if (theme === "dark") {
      setTheme("light");
    } else {
      setTheme("dark");
    }
  };

  // Close profile dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setIsProfileOpen(false);
      }
    }
    if (isProfileOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isProfileOpen]);

  const displayName = user?.displayName || "Quản trị viên";
  const userEmail = user?.email || "admin@ecom.local";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(-2)
    .map((w) => w[0]?.toUpperCase())
    .join("") || "AD";

  return (
    <header className="h-12 shrink-0 bg-[var(--surface)] border-b border-[var(--line)] flex items-center justify-between px-4 z-20">
      {/* Left: Sidebar toggle & Breadcrumbs */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={() => toggleSidebar()}
          aria-label={isCollapsed ? "Mở rộng thanh bên" : "Thu gọn thanh bên"}
          title="Thu gọn hoặc mở thanh bên ( [ )"
          className="inline-flex items-center justify-center w-8 h-8 rounded-md text-[var(--muted)] hover:bg-[var(--subtle)] hover:text-[var(--fg)] cursor-pointer transition-colors"
        >
          <Icon name="panel-left" className="w-4 h-4" />
        </button>

        <span className="w-px h-4 bg-[var(--line)] hidden sm:block" aria-hidden="true" />

        <Breadcrumbs />
      </div>

      {/* Right: Quick actions */}
      <div className="flex items-center gap-2">
        {/* Command Palette Trigger */}
        <button
          type="button"
          onClick={toggleCmd}
          className="hidden md:flex items-center gap-2 h-8 w-60 px-2.5 rounded-md border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--muted)] text-xs hover:bg-[var(--subtle)] hover:text-[var(--fg)] transition-colors cursor-pointer"
          aria-label="Tìm kiếm nhanh (Ctrl K)"
        >
          <Icon name="search" className="w-3.5 h-3.5" />
          <span className="flex-1 text-left truncate">Tìm kiếm nhanh…</span>
          <kbd className="px-1 py-0.2 rounded text-[10px] font-mono border border-[var(--line)] bg-[var(--subtle)]">
            Ctrl K
          </kbd>
        </button>

        <button
          type="button"
          onClick={toggleCmd}
          className="md:hidden inline-flex items-center justify-center w-8 h-8 rounded-md text-[var(--muted)] hover:bg-[var(--subtle)]"
          aria-label="Tìm kiếm nhanh"
        >
          <Icon name="search" className="w-4 h-4" />
        </button>

        {/* Notifications */}
        <button
          type="button"
          className="relative inline-flex items-center justify-center w-8 h-8 rounded-md text-[var(--muted)] hover:bg-[var(--subtle)] hover:text-[var(--fg)] cursor-pointer transition-colors"
          aria-label="Thông báo"
        >
          <Icon name="bell" className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[var(--bad)] ring-2 ring-[var(--surface)]" />
        </button>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={handleToggleTheme}
          title={theme === "dark" ? "Chuyển sang giao diện Sáng" : "Chuyển sang giao diện Tối"}
          aria-label="Đổi giao diện sáng hoặc tối"
          className="inline-flex items-center justify-center w-8 h-8 rounded-md text-[var(--muted)] hover:bg-[var(--subtle)] hover:text-[var(--fg)] cursor-pointer transition-colors"
        >
          {theme === "dark" ? (
            <Icon name="sun" className="w-4 h-4 text-amber-400" />
          ) : (
            <Icon name="moon" className="w-4 h-4 text-slate-700" />
          )}
        </button>

        {/* Profile Avatar & Dropdown */}
        <div className="relative pl-1" ref={profileRef}>
          <button
            type="button"
            onClick={() => setIsProfileOpen((prev) => !prev)}
            aria-expanded={isProfileOpen}
            aria-haspopup="true"
            aria-label="Menu tài khoản quản trị"
            className="flex items-center gap-2 p-0.5 rounded-full hover:ring-2 hover:ring-[var(--accent)] cursor-pointer transition-all focus:outline-none"
          >
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={displayName}
                className="w-7 h-7 rounded-full object-cover ring-1 ring-[var(--line)]"
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-[var(--accent-soft)] text-[var(--accent-text)] grid place-items-center text-xs font-bold ring-1 ring-[var(--line)]">
                {initials}
              </div>
            )}
          </button>

          {/* Account Dropdown Menu */}
          {isProfileOpen && (
            <div
              role="menu"
              className="absolute right-0 top-full mt-2 w-64 rounded-xl bg-[var(--surface)] border border-[var(--line-strong)] shadow-xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150"
            >
              {/* User info header */}
              <div className="px-3 py-2.5 border-b border-[var(--line)] mb-1">
                <div className="flex items-center gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-semibold text-[var(--fg)] truncate">
                        {displayName}
                      </p>
                      <Badge tone="info" className="text-[10px] px-1 py-0">
                        {user?.roles?.[0]?.name || "ADMIN"}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-[var(--muted)] truncate mt-0.5">
                      {userEmail}
                    </p>
                  </div>
                </div>
              </div>

              {/* Menu items */}
              <div className="py-1 space-y-0.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  role="menuitem"
                  onClick={() => {
                    setIsProfileOpen(false);
                    setIsChangePasswordOpen(true);
                  }}
                  className="w-full justify-start gap-2 px-3 py-2 text-xs font-medium text-[var(--fg)]"
                >
                  <Icon name="settings" className="w-3.5 h-3.5" />
                  <span>Đổi mật khẩu</span>
                </Button>

                <Button
                  type="button"
                  variant="danger-ghost"
                  size="sm"
                  role="menuitem"
                  onClick={async () => {
                    setIsProfileOpen(false);
                    navigate("/login", { replace: true });
                    await logout();
                  }}
                  className="w-full justify-start gap-2 px-3 py-2 text-xs font-medium text-[var(--bad)]"
                >
                  <Icon name="x" className="w-3.5 h-3.5" />
                  <span>Đăng xuất</span>
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      <ChangePasswordDialog
        isOpen={isChangePasswordOpen}
        onClose={() => setIsChangePasswordOpen(false)}
      />
    </header>
  );
}
