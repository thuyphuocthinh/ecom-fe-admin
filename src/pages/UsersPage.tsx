import { useState, useEffect, lazy, Suspense } from "react";
import { useNavigate } from "react-router";
import {
  UsersFilterBar,
  UsersTable,
  SuspendConfirmDialog,
  UserDetailDrawer,
  useUsersQuery,
  useUserCountsQuery,
  useUserMutations,
  type User,
} from "@/features/users";

import { usePagination } from "@/hooks/usePagination";
import { useUrlFilters } from "@/hooks/useUrlFilters";

const OrderDrawer = lazy(() =>
  import("@/features/orders/components/OrderDrawer").then((m) => ({
    default: m.OrderDrawer,
  }))
);

export function UsersPage() {
  const navigate = useNavigate();
  const { filters, setFilter } = useUrlFilters<{ status: string; q: string }>({
    defaultValues: { status: "", q: "" },
    aliasMap: { q: ["query"] },
  });

  // Modal confirm target
  const [suspendTarget, setSuspendTarget] = useState<{
    user?: User;
    ids?: string[];
  } | null>(null);

  // Drawer targets
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedOrderIdForDrawer, setSelectedOrderIdForDrawer] = useState<string | null>(null);

  // Queries
  const pagination = usePagination(JSON.stringify([filters.status, filters.q]));
  const { data: usersPage, isLoading } = useUsersQuery({
    status: filters.status,
    query: filters.q,
    page: pagination.page,
    limit: pagination.limit,
  });

  useEffect(() => {
    pagination.fit(usersPage?.totalPages);
  }, [pagination.fit, usersPage?.totalPages]);

  const users = usersPage?.items ?? [];

  const {
    data: statusCounts = {
      "": 0,
      ACTIVE: 0,
      SUSPENDED: 0,
    },
  } = useUserCountsQuery();

  // Mutations
  const { suspendUser, reinstateUser, bulkSuspend, bulkReinstate, isPending } =
    useUserMutations();

  const handleRequestSuspend = (user: User) => {
    setSuspendTarget({ user });
  };

  const handleConfirmSuspend = async () => {
    if (!suspendTarget) return;

    if (suspendTarget.user) {
      await suspendUser.mutateAsync(suspendTarget.user.id);
    } else if (suspendTarget.ids) {
      await bulkSuspend.mutateAsync(suspendTarget.ids);
    }

    setSuspendTarget(null);
  };

  const handleReinstate = async (user: User) => {
    await reinstateUser.mutateAsync(user.id);
  };

  const handleBulkSuspendRequest = (ids: string[]) => {
    setSuspendTarget({ ids });
  };

  const handleBulkReinstate = async (ids: string[]) => {
    await bulkReinstate.mutateAsync(ids);
  };

  const handleViewOrders = (user: User) => {
    navigate(`/orders?query=${encodeURIComponent(user.name)}`);
  };

  return (
    <div className="flex-1 flex flex-col space-y-4 min-h-0">
      {/* Page Header */}
      <div className="shrink-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <nav className="text-xs text-[var(--muted)] flex items-center gap-1.5 mb-1">
            <span>Bán hàng</span>
            <span>/</span>
            <span className="text-[var(--fg)] font-medium">Khách hàng</span>
          </nav>
          <h1 className="text-lg font-semibold tracking-tight text-[var(--fg)]">
            Khách hàng & Khóa tài khoản
          </h1>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            Quản lý tài khoản người dùng, phân quyền và khóa tài khoản gian lận
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="shrink-0">
        <UsersFilterBar
          currentStatus={filters.status}
          onStatusChange={(status) => setFilter("status", status)}
          statusCounts={statusCounts}
          searchQuery={filters.q}
          onSearchChange={(q) => setFilter("q", q)}
        />
      </div>

      {/* Users Table */}
      <UsersTable
        users={users}
        total={usersPage?.total ?? 0}
        page={pagination.page}
        limit={pagination.limit}
        onPageChange={pagination.setPage}
        onLimitChange={pagination.setLimit}
        isLoading={isLoading}
        onSelectUser={(u) => setSelectedUserId(u.id)}
        onRequestSuspend={handleRequestSuspend}
        onReinstate={handleReinstate}
        onViewOrders={handleViewOrders}
        onBulkSuspend={handleBulkSuspendRequest}
        onBulkReinstate={handleBulkReinstate}
        isPending={isPending}
      />

      {/* Suspend Confirmation Dialog */}
      <SuspendConfirmDialog
        isOpen={!!suspendTarget}
        onClose={() => setSuspendTarget(null)}
        onConfirm={handleConfirmSuspend}
        userEmail={suspendTarget?.user?.email}
        userName={suspendTarget?.user?.name}
        count={suspendTarget?.ids?.length}
        isPending={isPending}
      />

      {/* User Detail Drawer */}
      <UserDetailDrawer
        isOpen={Boolean(selectedUserId)}
        onClose={() => setSelectedUserId(null)}
        userId={selectedUserId}
        onViewOrders={handleViewOrders}
        onViewOrderDetail={(orderId) => setSelectedOrderIdForDrawer(orderId)}
        onRequestSuspend={handleRequestSuspend}
        onReinstate={handleReinstate}
        isPending={isPending}
      />

      {/* Direct Order Drawer from User's recent orders */}
      {Boolean(selectedOrderIdForDrawer) && (
        <Suspense fallback={null}>
          <OrderDrawer
            isOpen={Boolean(selectedOrderIdForDrawer)}
            onClose={() => setSelectedOrderIdForDrawer(null)}
            orderId={selectedOrderIdForDrawer}
          />
        </Suspense>
      )}
    </div>
  );
}
