import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { authService } from "../services/auth.service";

export function useChangePasswordMutation(onSuccessCallback?: () => void) {
  return useMutation({
    mutationFn: (payload: { currentPassword: string; newPassword: string }) =>
      authService.changePassword(payload),
    onSuccess: () => {
      toast.success("Đổi mật khẩu thành công!");
      onSuccessCallback?.();
    },
  });
}
