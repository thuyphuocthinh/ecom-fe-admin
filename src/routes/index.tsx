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
import { PermissionGuard } from "@/components/common/PermissionGuard";
import { PERMISSIONS } from "@/constants/permissions";

import { LoginPage } from "@/pages/LoginPage";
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
export const KnowledgePage = lazy(() =>
  import("@/pages/KnowledgePage").then((m) => ({ default: m.KnowledgePage }))
);
export const SupportTicketsPage = lazy(() =>
  import("@/pages/SupportTicketsPage").then((m) => ({
    default: m.SupportTicketsPage,
  }))
);
export const RolesPage = lazy(() =>
  import("@/pages/RolesPage").then((m) => ({ default: m.RolesPage }))
);
export const StaffPage = lazy(() =>
  import("@/pages/StaffPage").then((m) => ({ default: m.StaffPage }))
);
export const MaintenancePage = lazy(() =>
  import("@/pages/MaintenancePage").then((m) => ({ default: m.MaintenancePage }))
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
    path: "/maintenance",
    element: (
      <LazyRoute>
        <MaintenancePage />
      </LazyRoute>
    ),
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/login",
    element: (
      <PublicOnlyGuard>
        <LoginPage />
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
            <PermissionGuard permission={PERMISSIONS.dashboard.read}>
              <DashboardPage />
            </PermissionGuard>
          </LazyRoute>
        ),
      },
      {
        path: "orders",
        element: (
          <LazyRoute>
            <PermissionGuard permission={PERMISSIONS.orders.read}>
              <OrdersPage />
            </PermissionGuard>
          </LazyRoute>
        ),
      },
      {
        path: "products",
        element: (
          <LazyRoute>
            <PermissionGuard permission={PERMISSIONS.products.read}>
              <ProductsPage />
            </PermissionGuard>
          </LazyRoute>
        ),
      },
      {
        path: "categories",
        element: (
          <LazyRoute>
            <PermissionGuard permission={PERMISSIONS.categories.read}>
              <CategoriesPage />
            </PermissionGuard>
          </LazyRoute>
        ),
      },
      {
        path: "users",
        element: (
          <LazyRoute>
            <PermissionGuard permission={PERMISSIONS.users.read}>
              <UsersPage />
            </PermissionGuard>
          </LazyRoute>
        ),
      },
      {
        path: "inventory",
        element: (
          <LazyRoute>
            <PermissionGuard permission={PERMISSIONS.inventory.read}>
              <InventoryPage />
            </PermissionGuard>
          </LazyRoute>
        ),
      },
      {
        path: "vouchers",
        element: (
          <LazyRoute>
            <PermissionGuard permission={PERMISSIONS.vouchers.read}>
              <VouchersPage />
            </PermissionGuard>
          </LazyRoute>
        ),
      },
      {
        path: "roles",
        element: (
          <LazyRoute>
            <PermissionGuard permission={PERMISSIONS.roles.read}>
              <RolesPage />
            </PermissionGuard>
          </LazyRoute>
        ),
      },
      {
        path: "staff",
        element: (
          <LazyRoute>
            <PermissionGuard permission={PERMISSIONS.roles.read}>
              <StaffPage />
            </PermissionGuard>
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
            <PermissionGuard permission={PERMISSIONS.backups.read}>
              <BackupsPage />
            </PermissionGuard>
          </LazyRoute>
        ),
      },
      {
        path: "knowledge",
        element: (
          <LazyRoute>
            <PermissionGuard permission={PERMISSIONS.knowledge.read}>
              <KnowledgePage />
            </PermissionGuard>
          </LazyRoute>
        ),
      },
      {
        path: "support",
        element: (
          <LazyRoute>
            <PermissionGuard permission={PERMISSIONS.support.read}>
              <SupportTicketsPage />
            </PermissionGuard>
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
