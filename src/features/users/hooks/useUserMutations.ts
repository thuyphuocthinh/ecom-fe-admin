import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { userService } from "../services/user.service";
import { USERS_QUERY_KEY } from "./useUsersQuery";

export function useUserMutations() {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEY });
  };

  const suspendUser = useMutation({
    mutationFn: (id: string) => userService.suspendUser(id),
    onSuccess: (user) => {
      invalidate();
      toast.success(`Đã khóa tài khoản ${user.name}`);
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Không thể khóa tài khoản");
    },
  });

  const reinstateUser = useMutation({
    mutationFn: (id: string) => userService.reinstateUser(id),
    onSuccess: (user) => {
      invalidate();
      toast.success(`Đã mở khóa tài khoản ${user.name}`);
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Không thể mở khóa tài khoản");
    },
  });

  const bulkSuspend = useMutation({
    mutationFn: (ids: string[]) => userService.bulkSuspend(ids),
    onSuccess: (count) => {
      invalidate();
      toast.success(`Đã khóa ${count} tài khoản`);
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Lỗi khi khóa hàng loạt");
    },
  });

  const bulkReinstate = useMutation({
    mutationFn: (ids: string[]) => userService.bulkReinstate(ids),
    onSuccess: (count) => {
      invalidate();
      toast.success(`Đã mở khóa ${count} tài khoản`);
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Lỗi khi mở khóa hàng loạt");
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
