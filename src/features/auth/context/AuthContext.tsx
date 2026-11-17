import { useEffect, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { session } from "@/libs/api";
import { queryKeys } from "@/constants/queryKeys";
import { useAuth } from "../hooks/useAuth";

// Re-export useAuth to maintain 100% backward compatibility for all existing callers
export { useAuth };

/**
 * AuthProvider acts as an application-level lifecycle listener for
 * session expiration events triggered by the API client token refresher.
 * Completely free of useState, manual fetching, or mutation orchestration.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();

  useEffect(() => {
    return session.onExpired(() => {
      session.clear();
      queryClient.setQueryData(queryKeys.auth.me(), null);
      toast.warning("Phiên làm việc đã hết hạn. Vui lòng đăng nhập lại.");
    });
  }, [queryClient]);

  return <>{children}</>;
}
