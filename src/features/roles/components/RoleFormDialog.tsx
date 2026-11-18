import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal, Button, Input, Checkbox } from "@/components/ui";
import { roleFormSchema, type RoleFormValues } from "../schemas/role.schema";
import type { RoleItem, PermissionItem } from "../types/role.types";

export interface RoleFormDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: RoleFormValues) => Promise<void>;
  initialData?: RoleItem | null;
  permissionGroups: Record<string, PermissionItem[]>;
  isLoadingPermissions: boolean;
  isSubmitting: boolean;
}

export function RoleFormDialog({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  permissionGroups,
  isLoadingPermissions,
  isSubmitting,
}: RoleFormDialogProps) {
  const isEditing = Boolean(initialData);

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<RoleFormValues>({
    resolver: zodResolver(roleFormSchema),
    defaultValues: {
      code: "",
      name: "",
      description: "",
      permissionIds: [],
    },
  });

  useEffect(() => {
    if (initialData) {
      const pIds =
        initialData.permissionIds ||
        initialData.permissions?.map((p) => p.id) ||
        [];
      reset({
        code: initialData.code,
        name: initialData.name,
        description: initialData.description || "",
        permissionIds: pIds,
      });
    } else {
      reset({
        code: "",
        name: "",
        description: "",
        permissionIds: [],
      });
    }
  }, [initialData, reset, isOpen]);

  const selectedPermissions = watch("permissionIds") || [];

  const handleGroupToggle = (items: PermissionItem[]) => {
    const itemIds = items.map((i) => i.id);
    const allSelected = itemIds.every((id) =>
      selectedPermissions.includes(id)
    );

    if (allSelected) {
      setValue(
        "permissionIds",
        selectedPermissions.filter((id) => !itemIds.includes(id)),
        { shouldValidate: true }
      );
    } else {
      const next = Array.from(new Set([...selectedPermissions, ...itemIds]));
      setValue("permissionIds", next, { shouldValidate: true });
    }
  };

  const handleFormSubmit = async (values: RoleFormValues) => {
    await onSubmit(values);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? `Chỉnh sửa vai trò: ${initialData?.name}` : "Tạo vai trò mới"}
      subtitle="Thiết lập tên, mã và phân bổ các quyền hạn chi tiết trong hệ thống"
      size="xl"
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
            Hủy
          </Button>
          <Button
            variant="primary"
            onClick={handleSubmit(handleFormSubmit)}
            loading={isSubmitting}
          >
            {isEditing ? "Lưu thay đổi" : "Tạo vai trò"}
          </Button>
        </div>
      }
    >
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Mã vai trò (Code)"
            placeholder="VD: ORDER_MANAGER"
            required
            disabled={isEditing}
            hint={isEditing ? "Không thể thay đổi mã của vai trò đã tạo" : undefined}
            error={errors.code?.message}
            {...register("code")}
          />

          <Input
            label="Tên vai trò"
            placeholder="VD: Quản lý đơn hàng"
            required
            error={errors.name?.message}
            {...register("name")}
          />
        </div>

        <Input
          label="Mô tả"
          placeholder="Mô tả tóm tắt trách nhiệm của vai trò này..."
          error={errors.description?.message}
          {...register("description")}
        />

        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between border-b border-[var(--line)] pb-2">
            <h4 className="text-sm font-semibold text-[var(--fg)]">
              Phân quyền chi tiết ({selectedPermissions.length} đã chọn)
            </h4>
            {errors.permissionIds && (
              <p className="text-xs text-[var(--bad)] font-medium">
                {errors.permissionIds.message}
              </p>
            )}
          </div>

          {isLoadingPermissions ? (
            <div className="text-center p-6 text-xs text-[var(--muted)]">
              Đang tải danh mục quyền...
            </div>
          ) : (
            <div className="space-y-4 max-h-[420px] overflow-y-auto pr-2">
              <Controller
                control={control}
                name="permissionIds"
                render={({ field }) => (
                  <div className="space-y-4">
                    {Object.entries(permissionGroups).map(
                      ([moduleName, perms]) => {
                        const allSelected = perms.every((p) =>
                          field.value.includes(p.id)
                        );

                        return (
                          <div
                            key={moduleName}
                            className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-3 space-y-2.5"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--fg)]">
                                {moduleName} ({perms.length})
                              </span>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => handleGroupToggle(perms)}
                                className="h-6 px-2 text-[11px]"
                              >
                                {allSelected ? "Bỏ chọn tất cả" : "Chọn tất cả"}
                              </Button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-[var(--line)]/50">
                              {perms.map((p) => {
                                const checked =
                                  field.value.includes(p.id) ||
                                  field.value.includes(p.code);
                                return (
                                  <Checkbox
                                    key={p.id}
                                    id={`perm-${p.id}`}
                                    label={
                                      <div>
                                        <div className="text-xs font-medium text-[var(--fg)]">
                                          {p.name}
                                        </div>
                                        <div className="text-[10px] font-mono text-[var(--muted)] truncate max-w-[200px]">
                                          {p.code}
                                        </div>
                                      </div>
                                    }
                                    checked={checked}
                                    onChange={(e) => {
                                      if (e.target.checked) {
                                        field.onChange([
                                          ...field.value,
                                          p.id,
                                        ]);
                                      } else {
                                        field.onChange(
                                          field.value.filter(
                                            (id: string) =>
                                              id !== p.id && id !== p.code
                                          )
                                        );
                                      }
                                    }}
                                  />
                                );
                              })}
                            </div>
                          </div>
                        );
                      }
                    )}
                  </div>
                )}
              />
            </div>
          )}
        </div>
      </form>
    </Modal>
  );
}
