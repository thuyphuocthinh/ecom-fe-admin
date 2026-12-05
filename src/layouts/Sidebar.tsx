import { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router";
import { PERMISSIONS } from "@/constants/permissions";
import { Icon, type IconName } from "@/components/common/Icon";
import { Tooltip } from "@/components/ui";
import { useAdminUI } from "@/context/AdminUIContext";
import { usePermission } from "@/hooks/usePermission";
import { useSidebarBadges, type SidebarBadgeKey } from "./useSidebarBadges";

interface NavSubItem {
  name: string;
  to: string;
}

interface NavItem {
  id: string;
  name: string;
  to: string;
  iconName: IconName;
  /** Required permission to view this navigation item */
  requiredPermission?: string | string[];
  /** Which backend number to show beside the name */
  badgeKey?: SidebarBadgeKey;
  badgeTone?: "warn" | "neutral";
  children?: NavSubItem[];
}

interface NavGroup {
  group?: string;
  items: NavItem[];
}

function isNavParentActive(item: NavItem, pathname: string): boolean {
  if (item.to === "/") return pathname === "/";
  return pathname === item.to || pathname.startsWith(`${item.to}/`);
}

function getMatchingParentIds(pathname: string): string[] {
  const ids: string[] = [];
  for (const group of NAV_GROUPS) {
    for (const item of group.items) {
      if (item.children && isNavParentActive(item, pathname)) {
        ids.push(item.id);
      }
    }
  }
  return ids;
}

const NAV_GROUPS: NavGroup[] = [
  {
    items: [
      {
        id: "dashboard",
        name: "Tổng quan",
        to: "/",
        iconName: "dashboard",
        requiredPermission: PERMISSIONS.dashboard.read,
      },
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
        requiredPermission: PERMISSIONS.orders.read,
        badgeKey: "pendingOrders",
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
        requiredPermission: PERMISSIONS.users.read,
        children: [
          { name: "Tất cả khách hàng", to: "/users" },
          { name: "Hoạt động", to: "/users?status=ACTIVE" },
          { name: "Bị khóa", to: "/users?status=SUSPENDED" },
        ],
      },
      {
        id: "support",
        name: "Hỗ trợ khách hàng",
        to: "/support",
        iconName: "headphones",
        requiredPermission: PERMISSIONS.support.read,
        badgeKey: "openSupportTickets",
        badgeTone: "warn",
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
        requiredPermission: PERMISSIONS.products.read,
        badgeKey: "products",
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
        requiredPermission: PERMISSIONS.categories.read,
      },
      {
        id: "inventory",
        name: "Kho hàng (Inventory)",
        to: "/inventory",
        iconName: "inventory",
        requiredPermission: PERMISSIONS.inventory.read,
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
        requiredPermission: PERMISSIONS.vouchers.read,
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
        id: "staff",
        name: "Tài khoản Nhân viên",
        to: "/staff",
        iconName: "user-check",
        requiredPermission: PERMISSIONS.roles.read,
      },
      {
        id: "roles",
        name: "Vai trò & Phân quyền",
        to: "/roles",
        iconName: "users",
        requiredPermission: PERMISSIONS.roles.read,
      },
      {
        id: "settings",
        name: "Cài đặt",
        to: "/settings",
        iconName: "settings",
      },
      {
        id: "backups",
        name: "Sao lưu CSDL",
        to: "/backups",
        iconName: "database",
        requiredPermission: PERMISSIONS.backups.read,
      },
      {
        id: "knowledge",
        name: "Tri thức AI",
        to: "/knowledge",
        iconName: "sparkles",
        requiredPermission: PERMISSIONS.knowledge.read,
      },
    ],
  },
];

export function Sidebar() {
  const { isCollapsed } = useAdminUI();
  const location = useLocation();
  const { hasPermission } = usePermission();
  const badges = useSidebarBadges();
  const badgeOf = (item: NavItem) =>
    item.badgeKey ? badges[item.badgeKey] : undefined;

  // Dynamically filter navigation groups based on user permissions
  const visibleNavGroups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter(
      (item) =>
        !item.requiredPermission || hasPermission(item.requiredPermission)
    ),
  })).filter((group) => group.items.length > 0);

  // Track expanded parent items
  const [expandedIds, setExpandedIds] = useState<Set<string>>(
    () => new Set(getMatchingParentIds(location.pathname))
  );

  // Only auto-expand when entering a different route path; avoids re-opening
  // an active section right after the user collapses it.
  useEffect(() => {
    const matchingIds = getMatchingParentIds(location.pathname);
    if (matchingIds.length === 0) return;

    setExpandedIds((prev) => {
      const missing = matchingIds.filter((id) => !prev.has(id));
      if (missing.length === 0) return prev;
      return new Set([...prev, ...missing]);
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
        {visibleNavGroups.map((group, groupIndex) => {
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
                const isParentActive = isNavParentActive(item, location.pathname);
                const isExpanded = expandedIds.has(item.id);

                return (
                  <div key={item.id} className="relative group">
                    <div className="flex items-center">
                      <Tooltip
                        content={
                          badgeOf(item) !== undefined ? (
                            <span className="flex items-center gap-1.5">
                              <span>{item.name}</span>
                              <span className="tabular-nums px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[var(--subtle)] text-[var(--muted)]">
                                {badgeOf(item)}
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
                          aria-label={
                            isCollapsed
                              ? badgeOf(item) !== undefined
                                ? `${item.name} (${badgeOf(item)})`
                                : item.name
                              : undefined
                          }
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

                          {/* Badge: indicator dot only when collapsed so large counts never spill onto the icon */}
                          {badgeOf(item) !== undefined &&
                            (isCollapsed ? (
                              <span
                                aria-hidden="true"
                                className={`absolute top-1.5 right-2.5 w-2 h-2 rounded-full ring-2 ring-[var(--surface)] ${
                                  item.badgeTone === "warn"
                                    ? "bg-[var(--warn)]"
                                    : "bg-[var(--accent)]"
                                }`}
                              />
                            ) : (
                              <span
                                className={`tabular-nums text-[10px] font-bold px-1.5 py-0.5 rounded-full shrink-0 ${
                                  item.badgeTone === "warn"
                                    ? "bg-[var(--warn-bg)] text-[var(--warn)]"
                                    : "bg-[var(--subtle)] text-[var(--muted)]"
                                }`}
                              >
                                {badgeOf(item)}
                              </span>
                            ))}
                        </NavLink>
                      </Tooltip>

                      {/* Expand/Collapse Chevron (when not collapsed and has children) */}
                      {!isCollapsed && item.children && (
                        <button
                          type="button"
                          onClick={(e) => toggleExpand(item.id, e)}
                          aria-expanded={isExpanded}
                          aria-label={
                            isExpanded
                              ? `Thu gọn ${item.name}`
                              : `Mở rộng ${item.name}`
                          }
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
    </aside>
  );
}
