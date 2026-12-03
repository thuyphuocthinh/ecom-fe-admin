import { useSupportSocketHandlers } from "@/features/support/hooks/useSupportSocketHandlers";

export function SocketSynchronizer() {
  useSupportSocketHandlers();
  return null;
}
