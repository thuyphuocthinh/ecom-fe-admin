import { useState, useMemo } from "react";
import { Button, DebouncedSearchInput } from "@/components/ui";
import { Icon } from "@/components/common/Icon";
import { RequirePermission } from "@/components/common/RequirePermission";
import {
  useRolesQuery,
  usePermissionsQuery,
  useRoleMutations,
  roleService,
  RolesTable,
  RoleFormDialog,
  DeleteRoleConfirmDialog,
  type RoleItem,
  type RoleFormValues,
} from "@/features/roles";

export function RolesPage() {
  const [search, setSearch] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<RoleItem | null>(null);
  const [deletingRole, setDeletingRole] = useState<RoleItem | null>(null);

  const { data: roles = [], isLoading: isLoadingRoles } = useRolesQuery();
  const { data: permissionGroups = {}, isLoading: isLoadingPermissions } =
    usePermissionsQuery();

  const {
    createRole,
    isCreating,
    updateRole,
    isUpdating,
    deleteRole,
    isDeleting,
  } = useRoleMutations();

  const filteredRoles = useMemo(() => {
    if (!search.trim()) return roles;
    const term = search.toLowerCase();
    return roles.filter(
      (r) =>
        r.name.toLowerCase().includes(term) ||
        r.code.toLowerCase().includes(term) ||
        (r.description && r.description.toLowerCase().includes(term))
    );
  }, [roles, search]);

  const handleOpenCreate = () => {
    setEditingRole(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = async (role: RoleItem) => {
    setEditingRole(role);
    setIsFormOpen(true);
    try {
      const detail = await roleService.getRole(role.id);
      if (detail && detail.permissionIds) {
        setEditingRole(detail);
      }
    } catch {
      // Fallback keeps initial data
    }
  };

  const handleFormSubmit = async (values: RoleFormValues) => {
    if (editingRole) {
      await updateRole({
        id: editingRole.id,
        payload: {
          name: values.name,
          description: values.description,
          permissionIds: values.permissionIds,
        },
      });
    } else {
      await createRole({
        code: values.code,
        name: values.name,
        description: values.description,
        permissionIds: values.permissionIds,
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingRole) return;
    await deleteRole(deletingRole.id);
    setDeletingRole(null);
  };

  return (
    <div className="space-y-6 p-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--fg)]">
            Vai trò & Phân quyền
          </h1>
          <p className="text-sm text-[var(--muted)] mt-1">
            Quản trị các vai trò và phân bổ quyền hạn hạt nhân bảo mật cho tài
            khoản nội bộ
          </p>
        </div>

        <RequirePermission permission="system:roles:write">
          <Button
            variant="primary"
            onClick={handleOpenCreate}
            className="shrink-0"
          >
            <Icon name="plus" size={16} className="mr-1.5" />
            Tạo vai trò mới
          </Button>
        </RequirePermission>
      </div>

      {/* Filter / Search Bar */}
      <div className="flex items-center gap-3">
        <div className="w-full sm:w-80">
          <DebouncedSearchInput
            placeholder="Tìm theo tên hoặc mã vai trò..."
            value={search}
            onSearch={setSearch}
          />
        </div>
      </div>

      {/* Main Roles Table */}
      <RolesTable
        roles={filteredRoles}
        isLoading={isLoadingRoles}
        onEdit={handleOpenEdit}
        onDelete={(role) => setDeletingRole(role)}
      />

      {/* Create / Edit Form Dialog */}
      <RoleFormDialog
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleFormSubmit}
        initialData={editingRole}
        permissionGroups={permissionGroups}
        isLoadingPermissions={isLoadingPermissions}
        isSubmitting={isCreating || isUpdating}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteRoleConfirmDialog
        isOpen={Boolean(deletingRole)}
        onClose={() => setDeletingRole(null)}
        onConfirm={handleConfirmDelete}
        roleName={deletingRole?.name || ""}
        isDeleting={isDeleting}
      />
    </div>
  );
}
