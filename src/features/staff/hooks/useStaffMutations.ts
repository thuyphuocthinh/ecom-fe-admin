import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryKeys } from "@/constants/queryKeys";
import { staffService } from "../services/staff.service";
import type { StaffRole } from "../types/staff.types";

export function useStaffMutations() {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.staff.all });
  };

  const updateRole = useMutation({
    mutationFn: ({ id, role }: { id: string; role: StaffRole }) =>
      staffService.updateStaffRole(id, role),
    onSuccess: () => {
      toast.success("Cập nhật vai trò nhân viên thành công");
    },
    onSettled: () => {
      invalidate();
    },
  });

  const suspendStaff = useMutation({
    mutationFn: (id: string) => staffService.suspendStaff(id),
    onSuccess: (user) => {
      toast.success(`Đã khóa tài khoản nhân viên ${user.name}`);
    },
    onSettled: () => {
      invalidate();
    },
  });

  const reinstateStaff = useMutation({
    mutationFn: (id: string) => staffService.reinstateStaff(id),
    onSuccess: (user) => {
      toast.success(`Đã mở khóa tài khoản nhân viên ${user.name}`);
    },
    onSettled: () => {
      invalidate();
    },
  });

  const bulkSuspend = useMutation({
    mutationFn: (ids: string[]) => staffService.bulkSuspend(ids),
    onSuccess: (count) => {
      toast.success(`Đã khóa ${count} tài khoản nhân viên`);
    },
    onSettled: () => {
      invalidate();
    },
  });

  const bulkReinstate = useMutation({
    mutationFn: (ids: string[]) => staffService.bulkReinstate(ids),
    onSuccess: (count) => {
      toast.success(`Đã mở khóa ${count} tài khoản nhân viên`);
    },
    onSettled: () => {
      invalidate();
    },
  });

  const createStaff = useMutation({
    mutationFn: (values: {
      email: string;
      displayName: string;
      role: StaffRole;
    }) => staffService.createStaff(values),
    onSuccess: () => {
      toast.success("Tạo tài khoản nhân viên mới thành công");
    },
    onSettled: () => {
      invalidate();
    },
  });

  const resetPassword = useMutation({
    mutationFn: ({
      staffId,
      newPassword,
    }: {
      staffId: string;
      newPassword: string;
    }) => staffService.resetStaffPassword(staffId, newPassword),
    onSuccess: () => {
      toast.success("Đặt lại mật khẩu nhân viên thành công");
    },
    onSettled: () => {
      invalidate();
    },
  });

  return {
    createStaff,
    resetPassword,
    updateRole,
    suspendStaff,
    reinstateStaff,
    bulkSuspend,
    bulkReinstate,
    isPending:
      createStaff.isPending ||
      resetPassword.isPending ||
      updateRole.isPending ||
      suspendStaff.isPending ||
      reinstateStaff.isPending ||
      bulkSuspend.isPending ||
      bulkReinstate.isPending,
  };
}
