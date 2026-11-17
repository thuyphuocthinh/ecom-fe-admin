import {
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";
import clsx from "clsx";
import { Tooltip } from "@/components/ui";
import { usePermission } from "@/hooks/usePermission";

export interface RequirePermissionProps {
  permission: string | string[];
  children: ReactNode;
  mode?: "hide" | "disable";
  tooltip?: string;
  fallback?: ReactNode;
}

export function RequirePermission({
  permission,
  children,
  mode = "hide",
  tooltip = "Bạn không có quyền thực hiện thao tác này",
  fallback = null,
}: RequirePermissionProps) {
  const { hasPermission } = usePermission();
  const allowed = hasPermission(permission);

  if (allowed) return <>{children}</>;

  if (mode === "disable" && isValidElement(children)) {
    return (
      <Tooltip content={tooltip}>
        <span className="inline-block cursor-not-allowed">
          {cloneElement(
            children as ReactElement<{ disabled?: boolean; className?: string }>,
            {
              disabled: true,
              className: clsx(
                (children.props as { className?: string }).className,
                "pointer-events-none opacity-50"
              ),
            }
          )}
        </span>
      </Tooltip>
    );
  }

  return <>{fallback}</>;
}
