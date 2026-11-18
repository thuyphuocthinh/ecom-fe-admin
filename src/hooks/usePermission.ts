import { useAuth } from "@/features/auth";
import type { PermissionCode } from "@/constants/permissions";

export type PermissionTarget = PermissionCode | string;

export function usePermission() {
  const { user } = useAuth();

  const isSuperAdmin =
    user?.roles?.some(
      (r) =>
        r.code === "SUPER_ADMIN" ||
        r.code === "ADMIN" ||
        r.name === "SUPER_ADMIN" ||
        r.name === "SUPERADMIN" ||
        r.name === "ADMIN" ||
        r.name === "Quản trị viên Cấp cao" ||
        r.name === "Quản trị viên (Legacy)"
    ) ?? false;

  const matchOne = (target: PermissionTarget): boolean => {
    if (user?.permissions?.includes(target)) return true;
    // Strip module prefix if needed (e.g. "catalog:products:read" -> "products:read")
    const stripped = target.includes(":") ? target.split(":").slice(1).join(":") : target;
    if (user?.permissions?.includes(stripped)) return true;
    // Or target matches permission suffix (e.g. target "products:read" matches "catalog:products:read")
    return user?.permissions?.some((userP) => userP.endsWith(`:${target}`)) ?? false;
  };

  const hasPermission = (permission: PermissionTarget | PermissionTarget[]): boolean => {
    if (!user) return false;
    if (isSuperAdmin) return true;

    if (Array.isArray(permission)) {
      return permission.some(matchOne);
    }
    return matchOne(permission);
  };

  const hasAllPermissions = (permissions: PermissionTarget[]): boolean => {
    if (!user) return false;
    if (isSuperAdmin) return true;

    return permissions.every(matchOne);
  };

  return {
    hasPermission,
    hasAllPermissions,
    isSuperAdmin,
    roles: user?.roles ?? [],
    permissions: user?.permissions ?? [],
  };
}
