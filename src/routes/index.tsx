import { lazy, Suspense, type ReactNode } from "react";
import { Routes, Route } from "react-router";
import { AdminLayout } from "@/layouts/AdminLayout";
import { PageLoader } from "@/components/common/PageLoader";
import { RouteErrorBoundary } from "@/components/common/RouteErrorBoundary";
import { PlaceholderPage } from "@/pages/PlaceholderPage";

// Dynamic Code Splitting via React.lazy
export const DashboardPage = lazy(() =>
  import("@/pages/DashboardPage").then((m) => ({ default: m.DashboardPage }))
);
export const OrdersPage = lazy(() =>
  import("@/pages/OrdersPage").then((m) => ({ default: m.OrdersPage }))
);
export const ProductsPage = lazy(() =>
  import("@/pages/ProductsPage").then((m) => ({ default: m.ProductsPage }))
);
export const CategoriesPage = lazy(() =>
  import("@/pages/CategoriesPage").then((m) => ({ default: m.CategoriesPage }))
);
export const UsersPage = lazy(() =>
  import("@/pages/UsersPage").then((m) => ({ default: m.UsersPage }))
);
export const InventoryPage = lazy(() =>
  import("@/pages/InventoryPage").then((m) => ({ default: m.InventoryPage }))
);
export const SettingsPage = lazy(() =>
  import("@/pages/SettingsPage").then((m) => ({ default: m.SettingsPage }))
);

export function LazyRoute({ children }: { children: ReactNode }) {
  return (
    <RouteErrorBoundary>
      <Suspense fallback={<PageLoader />}>{children}</Suspense>
    </RouteErrorBoundary>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<AdminLayout />}>
        <Route
          index
          element={
            <LazyRoute>
              <DashboardPage />
            </LazyRoute>
          }
        />
        <Route
          path="orders"
          element={
            <LazyRoute>
              <OrdersPage />
            </LazyRoute>
          }
        />
        <Route
          path="products"
          element={
            <LazyRoute>
              <ProductsPage />
            </LazyRoute>
          }
        />
        <Route
          path="categories"
          element={
            <LazyRoute>
              <CategoriesPage />
            </LazyRoute>
          }
        />
        <Route
          path="users"
          element={
            <LazyRoute>
              <UsersPage />
            </LazyRoute>
          }
        />
        <Route
          path="inventory"
          element={
            <LazyRoute>
              <InventoryPage />
            </LazyRoute>
          }
        />
        <Route
          path="settings"
          element={
            <LazyRoute>
              <SettingsPage />
            </LazyRoute>
          }
        />
        <Route
          path="*"
          element={
            <PlaceholderPage
              title="Không tìm thấy trang"
              description="Trang bạn tìm kiếm không tồn tại trong hệ thống quản trị"
            />
          }
        />
      </Route>
    </Routes>
  );
}
