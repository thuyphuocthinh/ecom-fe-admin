import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryKeys } from "@/constants/queryKeys";
import { userService } from "../services/user.service";

export function useUserMutations() {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
  };

  const suspendUser = useMutation({
    mutationFn: (id: string) => userService.suspendUser(id),
    onSuccess: (user) => {
      toast.success(`Đã khóa tài khoản ${user.name}`);
    },
    onSettled: () => {
      invalidate();
    },
  });

  const reinstateUser = useMutation({
    mutationFn: (id: string) => userService.reinstateUser(id),
    onSuccess: (user) => {
      toast.success(`Đã mở khóa tài khoản ${user.name}`);
    },
    onSettled: () => {
      invalidate();
    },
  });

  const bulkSuspend = useMutation({
    mutationFn: (ids: string[]) => userService.bulkSuspend(ids),
    onSuccess: (count) => {
      toast.success(`Đã khóa ${count} tài khoản`);
    },
    onSettled: () => {
      invalidate();
    },
  });

  const bulkReinstate = useMutation({
    mutationFn: (ids: string[]) => userService.bulkReinstate(ids),
    onSuccess: (count) => {
      toast.success(`Đã mở khóa ${count} tài khoản`);
    },
    onSettled: () => {
      invalidate();
    },
  });

  return {
    suspendUser,
    reinstateUser,
    bulkSuspend,
    bulkReinstate,
    isPending:
      suspendUser.isPending ||
      reinstateUser.isPending ||
      bulkSuspend.isPending ||
      bulkReinstate.isPending,
  };
}
