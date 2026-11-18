import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { PERMISSIONS, type PermissionCode } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { Icon, type IconName } from "@/components/common/Icon";
import { Input } from "@/components/ui";
import { useCommandPalette } from "@/context/CommandPaletteContext";

interface NavCommand {
  id: string;
  title: string;
  path: string;
  category: string;
  iconName: IconName;
  requiredPermission?: PermissionCode;
}

const COMMANDS: NavCommand[] = [
  { id: "nav-dash", title: "Bảng điều khiển (Dashboard)", path: "/", category: "Trang", iconName: "dashboard", requiredPermission: PERMISSIONS.dashboard.read },
  { id: "nav-orders", title: "Quản lý Đơn hàng (Orders)", path: "/orders", category: "Trang", iconName: "orders", requiredPermission: PERMISSIONS.orders.read },
  { id: "nav-prods", title: "Sản phẩm & Biến thể SKU", path: "/products", category: "Trang", iconName: "products", requiredPermission: PERMISSIONS.products.read },
  { id: "nav-cats", title: "Cây Danh mục Sản phẩm", path: "/categories", category: "Trang", iconName: "categories", requiredPermission: PERMISSIONS.categories.read },
  { id: "nav-inv", title: "Quản lý Kho hàng (Inventory)", path: "/inventory", category: "Trang", iconName: "inventory", requiredPermission: PERMISSIONS.inventory.read },
  { id: "nav-users", title: "Khách hàng & Khóa tài khoản", path: "/users", category: "Trang", iconName: "users", requiredPermission: PERMISSIONS.users.read },
  { id: "nav-staff", title: "Tài khoản Nhân viên & Phân quyền", path: "/staff", category: "Trang", iconName: "user-check", requiredPermission: PERMISSIONS.roles.read },
  { id: "nav-settings", title: "Cài đặt hiển thị", path: "/settings", category: "Cài đặt", iconName: "settings" },
];

export function CommandPalette() {
  const { hasPermission } = usePermission();
  const { isCmdOpen, setIsCmdOpen } = useCommandPalette();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const filtered = COMMANDS.filter((cmd) => {
    const hasPerm = !cmd.requiredPermission || hasPermission(cmd.requiredPermission);
    const matchesQuery = cmd.title.toLowerCase().includes(query.toLowerCase());
    return hasPerm && matchesQuery;
  });

  useEffect(() => {
    if (!isCmdOpen) return;
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsCmdOpen(false);
      }
    };
    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, [isCmdOpen, setIsCmdOpen]);

  useEffect(() => {
    if (isCmdOpen) {
      setQuery("");
      setSelectedIndex(0);
      const timer = setTimeout(() => inputRef.current?.focus(), 50);
      return () => clearTimeout(timer);
    }
  }, [isCmdOpen]);

  const handleSelect = (cmd: NavCommand) => {
    setIsCmdOpen(false);
    navigate(cmd.path);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setIsCmdOpen(false);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % (filtered.length || 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filtered.length) % (filtered.length || 1));
    } else if (e.key === "Enter" && filtered[selectedIndex]) {
      e.preventDefault();
      handleSelect(filtered[selectedIndex]);
    }
  };

  if (!isCmdOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tìm kiếm nhanh"
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/50 backdrop-blur-sm"
      onClick={() => setIsCmdOpen(false)}
    >
      <div
        className="w-full max-w-xl rounded-xl border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--fg)] shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 h-12 border-b border-[var(--line)]">
          <Icon name="search" className="w-4 h-4 text-[var(--muted)] shrink-0" />
          <Input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Tìm trang, sản phẩm, đơn hàng, khách hàng…"
            // The palette's own bar draws the frame, so the field itself has none
            className="!h-8 !px-0 !border-transparent !bg-transparent !text-sm focus:!border-transparent focus:!ring-0"
            containerClassName="flex-1"
          />
          <kbd className="px-1.5 py-0.5 rounded text-[11px] font-mono border border-[var(--line)] bg-[var(--subtle)] text-[var(--muted)]">
            Esc
          </kbd>
        </div>

        <div
          id="palette-list"
          role="listbox"
          className="p-2 max-h-72 overflow-y-auto space-y-1"
        >
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-xs text-[var(--muted)]">
              Không tìm thấy lệnh hoặc trang phù hợp.
            </div>
          ) : (
            filtered.map((cmd, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={cmd.id}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(cmd)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-[var(--accent-soft)] text-[var(--accent-text)]"
                      : "text-[var(--fg)] hover:bg-[var(--subtle)]"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon name={cmd.iconName} className="w-4 h-4 shrink-0 opacity-80" />
                    <span>{cmd.title}</span>
                  </div>
                  {isSelected && (
                    <span className="flex items-center gap-1 text-[10px] text-[var(--muted)] font-mono">
                      <span>Mở ↵</span>
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className="px-4 h-9 border-t border-[var(--line)] flex items-center justify-between text-[11px] text-[var(--muted)] bg-[var(--subtle)]">
          <div className="flex items-center gap-3">
            <span><kbd className="font-mono">↑</kbd> <kbd className="font-mono">↓</kbd> để di chuyển</span>
            <span><kbd className="font-mono">Enter</kbd> để chọn</span>
          </div>
          <span>Ecom Navigation</span>
        </div>
      </div>
    </div>
  );
}
