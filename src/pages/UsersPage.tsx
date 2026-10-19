import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import {
  UsersFilterBar,
  UsersTable,
  SuspendConfirmDialog,
  useUsersQuery,
  useUserCountsQuery,
  useUserMutations,
  type User,
} from "@/features/users";

import { useDebounce } from "@/hooks/useDebounce";
import { usePagination } from "@/hooks/usePagination";

export function UsersPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentStatus = searchParams.get("status") || "";

  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 250);

  // Modal confirm target
  const [suspendTarget, setSuspendTarget] = useState<{
    user?: User;
    ids?: string[];
  } | null>(null);

  // Queries
  const pagination = usePagination(JSON.stringify([currentStatus, debouncedSearch]));
  const { data: usersPage, isLoading } = useUsersQuery({
    status: currentStatus,
    query: debouncedSearch,
    page: pagination.page,
    limit: pagination.limit,
  });
  pagination.fit(usersPage?.totalPages);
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

  const handleStatusChange = (status: string) => {
    setSearchParams(status ? { status } : {});
  };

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
    <div className="space-y-4 max-w-[1200px] mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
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
      <UsersFilterBar
        currentStatus={currentStatus}
        onStatusChange={handleStatusChange}
        statusCounts={statusCounts}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Users Table */}
      <UsersTable
        users={users}
        total={usersPage?.total ?? 0}
        page={pagination.page}
        limit={pagination.limit}
        onPageChange={pagination.setPage}
        onLimitChange={pagination.setLimit}
        isLoading={isLoading}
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
    </div>
  );
}
