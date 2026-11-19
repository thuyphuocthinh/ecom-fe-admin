import { useState, useEffect } from "react";
import {
  StaffFilterBar,
  StaffTable,
  StaffDetailDrawer,
  AssignRoleDialog,
  CreateStaffDialog,
  ResetStaffPasswordDialog,
  useStaffQuery,
  useStaffCountsQuery,
  useStaffMutations,
  type StaffUser,
  type StaffRole,
  type CreateStaffFormValues,
} from "@/features/staff";
import { Button } from "@/components/ui";
import { Icon } from "@/components/common/Icon";
import { SuspendConfirmDialog } from "@/features/users/components/SuspendConfirmDialog";
import { usePagination } from "@/hooks/usePagination";
import { useUrlFilters } from "@/hooks/useUrlFilters";

export function StaffPage() {
  const { filters, setFilter } = useUrlFilters<{ status: string; q: string }>({
    defaultValues: { status: "", q: "" },
    aliasMap: { q: ["query"] },
  });

  // Modal dialog states
  const [isCreateStaffOpen, setIsCreateStaffOpen] = useState(false);
  const [resetPasswordTarget, setResetPasswordTarget] = useState<StaffUser | null>(null);

  // Modal confirm targets
  const [suspendTarget, setSuspendTarget] = useState<{
    staff?: StaffUser;
    ids?: string[];
  } | null>(null);

  const [roleChangeTarget, setRoleChangeTarget] = useState<StaffUser | null>(
    null,
  );

  // Drawer target
  const [selectedStaffId, setSelectedStaffId] = useState<string | null>(null);

  // Queries
  const pagination = usePagination(JSON.stringify([filters.status, filters.q]));
  const { data: staffPage, isLoading } = useStaffQuery({
    status: filters.status,
    query: filters.q,
    page: pagination.page,
    limit: pagination.limit,
  });

  useEffect(() => {
    pagination.fit(staffPage?.totalPages);
  }, [pagination.fit, staffPage?.totalPages]);

  const staffList = staffPage?.items ?? [];

  const {
    data: statusCounts = {
      "": 0,
      ACTIVE: 0,
      SUSPENDED: 0,
    },
  } = useStaffCountsQuery();

  // Mutations
  const {
    createStaff,
    resetPassword,
    suspendStaff,
    reinstateStaff,
    bulkSuspend,
    bulkReinstate,
    updateRole,
    isPending,
  } = useStaffMutations();

  const handleCreateStaff = async (values: CreateStaffFormValues) => {
    return await createStaff.mutateAsync(values);
  };

  const handleResetPassword = async (params: { staffId: string; newPassword: string }) => {
    await resetPassword.mutateAsync(params);
  };

  const handleRequestSuspend = (staff: StaffUser) => {
    setSuspendTarget({ staff });
  };

  const handleConfirmSuspend = async () => {
    if (!suspendTarget) return;

    if (suspendTarget.staff) {
      await suspendStaff.mutateAsync(suspendTarget.staff.id);
    } else if (suspendTarget.ids) {
      await bulkSuspend.mutateAsync(suspendTarget.ids);
    }

    setSuspendTarget(null);
  };

  const handleReinstate = async (staff: StaffUser) => {
    await reinstateStaff.mutateAsync(staff.id);
  };

  const handleBulkSuspendRequest = (ids: string[]) => {
    setSuspendTarget({ ids });
  };

  const handleBulkReinstate = async (ids: string[]) => {
    await bulkReinstate.mutateAsync(ids);
  };

  const handleConfirmChangeRole = async (newRole: StaffRole) => {
    if (!roleChangeTarget) return;
    await updateRole.mutateAsync({
      id: roleChangeTarget.id,
      role: newRole,
    });
    setRoleChangeTarget(null);
  };

  return (
    <div className="flex-1 flex flex-col space-y-4 min-h-0">
      {/* Page Header */}
      <div className="shrink-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <nav className="text-xs text-[var(--muted)] flex items-center gap-1.5 mb-1">
            <span>Hệ thống</span>
            <span>/</span>
            <span className="text-[var(--fg)] font-medium">Nhân viên</span>
          </nav>
          <h1 className="text-lg font-semibold tracking-tight text-[var(--fg)]">
            Tài khoản Nhân viên & Phân quyền
          </h1>
          <p className="text-xs text-[var(--muted)] mt-0.5">
            Quản trị danh sách nhân sự nội bộ, phân quyền vai trò và bảo vệ tài khoản hệ thống
          </p>
        </div>
        <div className="shrink-0">
          <Button
            type="button"
            onClick={() => setIsCreateStaffOpen(true)}
            className="gap-1.5"
          >
            <Icon name="plus" size={15} />
            <span>Thêm nhân viên</span>
          </Button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="shrink-0">
        <StaffFilterBar
          currentStatus={filters.status}
          onStatusChange={(status) => setFilter("status", status)}
          statusCounts={statusCounts}
          searchQuery={filters.q}
          onSearchChange={(q) => setFilter("q", q)}
        />
      </div>

      {/* Staff Table */}
      <StaffTable
        staffList={staffList}
        total={staffPage?.total ?? 0}
        page={pagination.page}
        limit={pagination.limit}
        onPageChange={pagination.setPage}
        onLimitChange={pagination.setLimit}
        isLoading={isLoading}
        onSelectStaff={(u) => setSelectedStaffId(u.id)}
        onRequestChangeRole={(u) => setRoleChangeTarget(u)}
        onRequestResetPassword={(u) => setResetPasswordTarget(u)}
        onRequestSuspend={handleRequestSuspend}
        onReinstate={handleReinstate}
        onBulkSuspend={handleBulkSuspendRequest}
        onBulkReinstate={handleBulkReinstate}
        isPending={isPending}
      />

      {/* Create Staff Dialog */}
      <CreateStaffDialog
        isOpen={isCreateStaffOpen}
        onClose={() => setIsCreateStaffOpen(false)}
        onSubmit={handleCreateStaff}
        isSubmitting={createStaff.isPending}
      />

      {/* Reset Password Dialog */}
      <ResetStaffPasswordDialog
        isOpen={Boolean(resetPasswordTarget)}
        onClose={() => setResetPasswordTarget(null)}
        targetStaff={resetPasswordTarget}
        onReset={handleResetPassword}
        isSubmitting={resetPassword.isPending}
      />

      {/* Suspend Confirmation Dialog */}
      <SuspendConfirmDialog
        isOpen={Boolean(suspendTarget)}
        onClose={() => setSuspendTarget(null)}
        onConfirm={handleConfirmSuspend}
        userEmail={suspendTarget?.staff?.email}
        userName={suspendTarget?.staff?.name}
        count={suspendTarget?.ids?.length}
        isPending={isPending}
      />

      {/* Staff Detail Drawer */}
      <StaffDetailDrawer
        isOpen={Boolean(selectedStaffId)}
        onClose={() => setSelectedStaffId(null)}
        staffId={selectedStaffId}
        onRequestSuspend={handleRequestSuspend}
        onReinstate={handleReinstate}
        isPending={isPending}
      />

      {/* Assign Role Dialog */}
      <AssignRoleDialog
        isOpen={Boolean(roleChangeTarget)}
        onClose={() => setRoleChangeTarget(null)}
        staff={roleChangeTarget}
        onConfirm={handleConfirmChangeRole}
        isPending={isPending}
      />
    </div>
  );
}
