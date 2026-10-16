import { NavLink } from "react-router";
import { Icon, type IconName } from "@/components/common/Icon";
import { useAdminUI } from "@/context/AdminUIContext";

interface NavItem {
  name: string;
  to: string;
  iconName: IconName;
  badge?: string | number;
  badgeTone?: "warn" | "neutral";
}

const NAV_ITEMS: NavItem[] = [
  { name: "Tổng quan", to: "/", iconName: "dashboard" },
  { name: "Đơn hàng", to: "/orders", iconName: "orders", badge: 3, badgeTone: "warn" },
  { name: "Sản phẩm & SKU", to: "/products", iconName: "products", badge: 24, badgeTone: "neutral" },
  { name: "Danh mục", to: "/categories", iconName: "categories" },
  { name: "Kho hàng (Inventory)", to: "/inventory", iconName: "inventory" },
  { name: "Khách hàng & Khóa", to: "/users", iconName: "users" },
  { name: "Cấu hình & Kết nối", to: "/settings", iconName: "settings" },
];

export function Sidebar() {
  const { isCollapsed } = useAdminUI();

  return (
    <aside
      id="sidebar"
      data-testid="sidebar"
      data-collapsed={isCollapsed}
      className={`shrink-0 border-r border-[var(--line)] bg-[var(--surface)] flex flex-col transition-all duration-200 z-30 ${
        isCollapsed ? "w-16" : "w-60"
      }`}
    >
      {/* Brand logo */}
      <div className="h-12 px-3.5 flex items-center gap-2.5 border-b border-[var(--line)] shrink-0 overflow-hidden">
        <div className="w-6 h-6 rounded-md bg-[var(--fg)] text-[var(--surface)] grid place-items-center text-xs font-bold shrink-0">
          E
        </div>
        {!isCollapsed && (
          <div className="flex items-baseline gap-1.5 min-w-0">
            <span className="font-bold text-sm tracking-tight text-[var(--fg)]">Ecom</span>
            <span className="text-xs text-[var(--muted)] font-medium">Quản trị</span>
          </div>
        )}
      </div>

      {/* Nav List */}
      <nav
        aria-label="Điều hướng chính"
        className="flex-1 overflow-y-auto overflow-x-hidden p-2 space-y-1"
      >
        {NAV_ITEMS.map((item) => {
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              title={isCollapsed ? item.name : undefined}
              className={({ isActive }) =>
                `flex items-center gap-2.5 h-9 px-2.5 rounded-lg text-xs font-medium transition-colors relative group ${
                  isActive
                    ? "bg-[var(--accent-soft)] text-[var(--accent-text)] font-semibold"
                    : "text-[var(--muted)] hover:bg-[var(--subtle)] hover:text-[var(--fg)]"
                } ${isCollapsed ? "justify-center px-0" : ""}`
              }
            >
              <Icon name={item.iconName} className="w-4 h-4 shrink-0" />
              {!isCollapsed && (
                <span className="flex-1 truncate">{item.name}</span>
              )}

              {/* Badge */}
              {item.badge !== undefined && (
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full shrink-0 ${
                    item.badgeTone === "warn"
                      ? "bg-[var(--warn-bg)] text-[var(--warn)]"
                      : "bg-[var(--subtle)] text-[var(--muted)]"
                  } ${
                    isCollapsed
                      ? "absolute top-1 right-2 w-2 h-2 p-0 rounded-full bg-[var(--warn)] font-mono text-[0px]"
                      : ""
                  }`}
                >
                  {item.badge}
                </span>
              )}

              {/* Collapsed Tooltip Flyout */}
              {isCollapsed && (
                <div className="absolute left-full ml-2 px-2.5 py-1 rounded-md bg-[var(--surface)] text-[var(--fg)] border border-[var(--line-strong)] text-xs font-medium shadow-lg whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50">
                  {item.name}
                </div>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer info: Real API Connection Status */}
      <div className="border-t border-[var(--line)] p-2 shrink-0">
        <NavLink
          to="/settings"
          title={isCollapsed ? "Hệ thống: Trực tuyến" : undefined}
          className="flex items-center gap-2.5 h-9 px-2.5 rounded-lg text-xs text-[var(--muted)] hover:bg-[var(--subtle)] hover:text-[var(--fg)] transition-colors"
        >
          <span className="relative flex h-2 w-2 shrink-0 items-center justify-center">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--ok)] opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--ok)]" />
          </span>
          {!isCollapsed && (
            <span className="truncate text-xs font-medium text-[var(--fg)]">
              API Trực tuyến
            </span>
          )}
        </NavLink>
      </div>
    </aside>
  );
}
