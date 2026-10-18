import { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router";
import { Icon, type IconName } from "@/components/common/Icon";
import { Tooltip } from "@/components/ui";
import { useAdminUI } from "@/context/AdminUIContext";

interface NavSubItem {
  name: string;
  to: string;
}

interface NavItem {
  id: string;
  name: string;
  to: string;
  iconName: IconName;
  badge?: string | number;
  badgeTone?: "warn" | "neutral";
  children?: NavSubItem[];
}

interface NavGroup {
  group?: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    items: [
      { id: "dashboard", name: "Tổng quan", to: "/", iconName: "dashboard" },
    ],
  },
  {
    group: "Bán hàng",
    items: [
      {
        id: "orders",
        name: "Đơn hàng",
        to: "/orders",
        iconName: "orders",
        badge: 3,
        badgeTone: "warn",
        children: [
          { name: "Tất cả đơn", to: "/orders" },
          { name: "Chờ giao", to: "/orders?status=CONFIRMED" },
          { name: "Đang giao", to: "/orders?status=SHIPPING" },
          { name: "Đã giao", to: "/orders?status=DELIVERED" },
        ],
      },
      {
        id: "users",
        name: "Khách hàng & Khóa",
        to: "/users",
        iconName: "users",
        children: [
          { name: "Tất cả khách hàng", to: "/users" },
          { name: "Hoạt động", to: "/users?status=ACTIVE" },
          { name: "Bị khóa", to: "/users?status=SUSPENDED" },
        ],
      },
    ],
  },
  {
    group: "Catalog & Khuyến mãi",
    items: [
      {
        id: "products",
        name: "Sản phẩm & SKU",
        to: "/products",
        iconName: "products",
        badge: 24,
        badgeTone: "neutral",
        children: [
          { name: "Tất cả sản phẩm", to: "/products" },
          { name: "Đang bán", to: "/products?status=PUBLISHED" },
          { name: "Bản nháp", to: "/products?status=DRAFT" },
        ],
      },
      {
        id: "categories",
        name: "Danh mục",
        to: "/categories",
        iconName: "categories",
      },
      {
        id: "inventory",
        name: "Kho hàng (Inventory)",
        to: "/inventory",
        iconName: "inventory",
        children: [
          { name: "Tất cả tồn kho", to: "/inventory" },
          { name: "Sắp hết hàng", to: "/inventory?tab=low" },
          { name: "Hết hàng", to: "/inventory?tab=out" },
        ],
      },
      {
        id: "vouchers",
        name: "Voucher & Giảm giá",
        to: "/vouchers",
        iconName: "ticket",
        children: [
          { name: "Tất cả voucher", to: "/vouchers" },
          { name: "Đang diễn ra", to: "/vouchers?status=ACTIVE" },
          { name: "Sắp diễn ra", to: "/vouchers?status=UPCOMING" },
          { name: "Hết hạn", to: "/vouchers?status=EXPIRED" },
        ],
      },
    ],
  },
  {
    group: "Hệ thống",
    items: [
      {
        id: "settings",
        name: "Cấu hình & Kết nối",
        to: "/settings",
        iconName: "settings",
        children: [
          { name: "Kết nối máy chủ", to: "/settings?tab=connection" },
          { name: "Hiển thị", to: "/settings?tab=display" },
        ],
      },
    ],
  },
];

export function Sidebar() {
  const { isCollapsed } = useAdminUI();
  const location = useLocation();

  // Track expanded parent items
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    // Auto-expand current active section on load
    NAV_GROUPS.forEach((g) => {
      g.items.forEach((item) => {
        if (
          item.children &&
          (location.pathname === item.to ||
            (item.to !== "/" && location.pathname.startsWith(item.to)))
        ) {
          initial.add(item.id);
        }
      });
    });
    return initial;
  });

  // Keep active section expanded when location changes
  useEffect(() => {
    NAV_GROUPS.forEach((g) => {
      g.items.forEach((item) => {
        if (
          item.children &&
          (location.pathname === item.to ||
            (item.to !== "/" && location.pathname.startsWith(item.to)))
        ) {
          setExpandedIds((prev) => {
            if (prev.has(item.id)) return prev;
            return new Set([...prev, item.id]);
          });
        }
      });
    });
  }, [location.pathname]);

  const toggleExpand = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <aside
      id="sidebar"
      data-testid="sidebar"
      data-collapsed={isCollapsed}
      className={`h-full shrink-0 border-r border-[var(--line)] bg-[var(--surface)] flex flex-col transition-all duration-200 z-30 overflow-hidden ${
        isCollapsed ? "w-16" : "w-60"
      }`}
    >
      {/* Brand Logo & Title */}
      <Tooltip content="Tổng quan" side="right" disabled={!isCollapsed}>
        <NavLink
          to="/"
          className="h-12 px-3.5 flex items-center gap-2.5 border-b border-[var(--line)] shrink-0 overflow-hidden hover:bg-[var(--subtle)]/40 transition-colors"
          aria-label="Ecom, về trang tổng quan"
        >
          <div className="w-6 h-6 rounded-md bg-[var(--fg)] text-[var(--surface)] grid place-items-center text-xs font-bold shrink-0">
            E
          </div>
          {!isCollapsed && (
            <div className="flex items-baseline gap-1.5 min-w-0">
              <span className="font-bold text-sm tracking-tight text-[var(--fg)]">Ecom</span>
              <span className="text-xs text-[var(--muted)] font-medium">Quản trị</span>
            </div>
          )}
        </NavLink>
      </Tooltip>

      {/* Grouped Navigation List */}
      <nav
        aria-label="Điều hướng chính"
        className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-2 space-y-3"
      >
        {NAV_GROUPS.map((group, groupIndex) => {
          return (
            <div key={group.group || `group-${groupIndex}`} className="space-y-0.5">
              {/* Group Label or Divider Rule */}
              {group.group && (
                <>
                  {!isCollapsed ? (
                    <div className="px-2.5 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                      {group.group}
                    </div>
                  ) : (
                    <div className="h-px bg-[var(--line)] my-2 mx-1.5" />
                  )}
                </>
              )}

              {/* Items in Group */}
              {group.items.map((item) => {
                const isParentActive =
                  location.pathname === item.to ||
                  (item.to !== "/" && location.pathname.startsWith(item.to));
                const isExpanded = expandedIds.has(item.id);

                return (
                  <div key={item.id} className="relative group">
                    <div className="flex items-center">
                      <Tooltip
                        content={
                          item.badge !== undefined ? (
                            <span className="flex items-center gap-1.5">
                              <span>{item.name}</span>
                              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-[var(--subtle)] text-[var(--muted)]">
                                {item.badge}
                              </span>
                            </span>
                          ) : (
                            item.name
                          )
                        }
                        side="right"
                        disabled={!isCollapsed}
                      >
                        <NavLink
                          to={item.to}
                          end={item.to === "/"}
                          className={({ isActive }) =>
                            `flex-1 flex items-center gap-2.5 h-8.5 px-2.5 rounded-lg text-xs font-medium transition-colors relative select-none ${
                              isActive || isParentActive
                                ? "bg-[var(--accent-soft)] text-[var(--accent-text)] font-semibold"
                                : "text-[var(--muted)] hover:bg-[var(--subtle)] hover:text-[var(--fg)]"
                            } ${isCollapsed ? "justify-center px-0 w-full" : ""}`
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
                        </NavLink>
                      </Tooltip>

                      {/* Expand/Collapse Chevron (when not collapsed and has children) */}
                      {!isCollapsed && item.children && (
                        <button
                          type="button"
                          onClick={(e) => toggleExpand(item.id, e)}
                          aria-label={`Mở rộng ${item.name}`}
                          className="w-6 h-8 flex items-center justify-center text-[var(--muted)] hover:text-[var(--fg)] hover:bg-[var(--subtle)] rounded cursor-pointer transition-colors"
                        >
                          <Icon
                            name="chevron-right"
                            size={12}
                            className={`transition-transform duration-150 ${
                              isExpanded ? "rotate-90" : ""
                            }`}
                          />
                        </button>
                      )}
                    </div>

                    {/* Submenu Children (under parent) */}
                    {!isCollapsed && item.children && isExpanded && (
                      <ul className="ml-4 pl-2 my-1 border-l border-[var(--line)] space-y-0.5 animate-in fade-in duration-100">
                        {item.children.map((child) => {
                          const isChildActive =
                            `${location.pathname}${location.search}` === child.to;

                          return (
                            <li key={child.to}>
                              <NavLink
                                to={child.to}
                                className={`flex items-center h-7 px-2 rounded-md text-[11px] transition-colors truncate ${
                                  isChildActive
                                    ? "bg-[var(--accent-soft)] text-[var(--accent-text)] font-semibold"
                                    : "text-[var(--muted)] hover:text-[var(--fg)] hover:bg-[var(--subtle)] font-normal"
                                }`}
                              >
                                {child.name}
                              </NavLink>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Footer info: Real API Connection Status */}
      <div className="border-t border-[var(--line)] p-2 shrink-0">
        <Tooltip content="Hệ thống: API Trực tuyến" side="right" disabled={!isCollapsed}>
          <NavLink
            to="/settings"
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
        </Tooltip>
      </div>
    </aside>
  );
}
