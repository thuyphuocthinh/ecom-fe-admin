import { type ReactNode } from "react";
import { usePermission } from "@/hooks/usePermission";
import { Forbidden403Page } from "@/pages/Forbidden403Page";

export interface PermissionGuardProps {
  permission: string | string[];
  children: ReactNode;
  fallback?: ReactNode;
}

export function PermissionGuard({
  permission,
  children,
  fallback = <Forbidden403Page />,
}: PermissionGuardProps) {
  const { hasPermission } = usePermission();
  const allowed = hasPermission(permission);

  if (!allowed) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
