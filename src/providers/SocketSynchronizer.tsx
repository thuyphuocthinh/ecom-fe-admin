import { useSupportSocketHandlers } from "@/features/support/hooks/useSupportSocketHandlers";
import { useNotificationSocketHandlers } from "@/features/notifications";
import { router } from "@/routes";

export function SocketSynchronizer() {
  useSupportSocketHandlers();
  useNotificationSocketHandlers({
    onNavigate: (route) => {
      void router.navigate(route);
    },
  });
  return null;
}
