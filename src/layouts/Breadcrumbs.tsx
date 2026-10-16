import { useLocation, Link } from "react-router";
import { Icon } from "@/components/common/Icon";

const ROUTE_NAMES: Record<string, string> = {
  "": "Tổng quan",
  dashboard: "Tổng quan",
  orders: "Đơn hàng",
  products: "Sản phẩm & SKU",
  categories: "Cây Danh mục",
  inventory: "Kho hàng (Inventory)",
  users: "Khách hàng & Đình chỉ",
  settings: "Cấu hình & Kết nối",
};

export function Breadcrumbs() {
  const location = useLocation();
  const pathnames = location.pathname.split("/").filter((x) => x);

  return (
    <nav aria-label="Vị trí hiện tại" className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
      <Link
        to="/"
        className="hover:text-[var(--fg)] transition-colors font-medium text-[var(--muted)]"
      >
        Ecom Admin
      </Link>
      {pathnames.length === 0 ? (
        <>
          <Icon name="chevron-right" className="w-3.5 h-3.5 shrink-0 opacity-40" />
          <span className="text-[var(--fg)] font-semibold">Tổng quan</span>
        </>
      ) : (
        pathnames.map((segment, index) => {
          const to = `/${pathnames.slice(0, index + 1).join("/")}`;
          const isLast = index === pathnames.length - 1;
          const name = ROUTE_NAMES[segment] || segment;

          return (
            <span key={to} className="flex items-center gap-1.5">
              <Icon name="chevron-right" className="w-3.5 h-3.5 shrink-0 opacity-40" />
              {isLast ? (
                <span className="text-[var(--fg)] font-semibold">{name}</span>
              ) : (
                <Link to={to} className="hover:text-[var(--fg)] transition-colors">
                  {name}
                </Link>
              )}
            </span>
          );
        })
      )}
    </nav>
  );
}
