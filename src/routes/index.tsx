import { lazy, Suspense, type ReactNode } from "react";
import {
  createBrowserRouter,
  useRoutes,
  type RouteObject,
} from "react-router";
import { AdminLayout } from "@/layouts/AdminLayout";
import { PageLoader } from "@/components/common/PageLoader";
import { RouteErrorBoundary } from "@/components/common/RouteErrorBoundary";
import { PlaceholderPage } from "@/pages/PlaceholderPage";
import { AuthGuard } from "@/features/auth/components/AuthGuard";
import { PublicOnlyGuard } from "@/features/auth/components/PublicOnlyGuard";

// Dynamic Code Splitting via React.lazy
export const LoginPage = lazy(() =>
  import("@/pages/LoginPage").then((m) => ({ default: m.LoginPage }))
);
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
export const VouchersPage = lazy(() =>
  import("@/pages/VouchersPage").then((m) => ({ default: m.VouchersPage }))
);
export const SettingsPage = lazy(() =>
  import("@/pages/SettingsPage").then((m) => ({ default: m.SettingsPage }))
);
export const BackupsPage = lazy(() =>
  import("@/pages/BackupsPage").then((m) => ({ default: m.BackupsPage }))
);

export function LazyRoute({ children }: { children: ReactNode }) {
  return (
    <RouteErrorBoundary>
      <Suspense fallback={<PageLoader />}>{children}</Suspense>
    </RouteErrorBoundary>
  );
}

/**
 * Modern Object-based Router Definitions (RouteObject[]).
 * Provides clear, centralized, and type-safe route objects configuration.
 */
export const routes: RouteObject[] = [
  {
    path: "/login",
    element: (
      <PublicOnlyGuard>
        <LazyRoute>
          <LoginPage />
        </LazyRoute>
      </PublicOnlyGuard>
    ),
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/",
    element: (
      <AuthGuard>
        <AdminLayout />
      </AuthGuard>
    ),
    errorElement: <RouteErrorBoundary />,
    children: [
      {
        index: true,
        element: (
          <LazyRoute>
            <DashboardPage />
          </LazyRoute>
        ),
      },
      {
        path: "orders",
        element: (
          <LazyRoute>
            <OrdersPage />
          </LazyRoute>
        ),
      },
      {
        path: "products",
        element: (
          <LazyRoute>
            <ProductsPage />
          </LazyRoute>
        ),
      },
      {
        path: "categories",
        element: (
          <LazyRoute>
            <CategoriesPage />
          </LazyRoute>
        ),
      },
      {
        path: "users",
        element: (
          <LazyRoute>
            <UsersPage />
          </LazyRoute>
        ),
      },
      {
        path: "inventory",
        element: (
          <LazyRoute>
            <InventoryPage />
          </LazyRoute>
        ),
      },
      {
        path: "vouchers",
        element: (
          <LazyRoute>
            <VouchersPage />
          </LazyRoute>
        ),
      },
      {
        path: "settings",
        element: (
          <LazyRoute>
            <SettingsPage />
          </LazyRoute>
        ),
      },
      {
        path: "backups",
        element: (
          <LazyRoute>
            <BackupsPage />
          </LazyRoute>
        ),
      },
      {
        path: "*",
        element: (
          <PlaceholderPage
            title="Không tìm thấy trang"
            description="Trang bạn tìm kiếm không tồn tại trong hệ thống quản trị"
          />
        ),
      },
    ],
  },
];

/**
 * Browser Router instance built from the route objects tree.
 */
export const router = createBrowserRouter(routes);

/**
 * Hook-based route renderer for embedding routes inside BrowserRouter/MemoryRouter.
 */
export function AppRoutes() {
  return useRoutes(routes);
}
