import { Icon } from "@/components/common/Icon";
import { useAdminUI } from "@/context/AdminUIContext";
import { Breadcrumbs } from "./Breadcrumbs";

export function Header() {
  const { toggleSidebar, isCollapsed, toggleCmd, theme, setTheme } = useAdminUI();

  const handleToggleTheme = () => {
    if (theme === "dark") {
      setTheme("light");
    } else {
      setTheme("dark");
    }
  };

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

        {/* Profile Avatar */}
        <div className="flex items-center gap-2 pl-1 cursor-pointer">
          <div className="w-7 h-7 rounded-full bg-[var(--accent-soft)] text-[var(--accent-text)] grid place-items-center text-xs font-bold ring-1 ring-[var(--line)]">
            AD
          </div>
        </div>
      </div>
    </header>
  );
}
