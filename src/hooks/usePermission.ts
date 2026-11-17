import { useAuth } from "@/features/auth";

export function usePermission() {
  const { user } = useAuth();

  const isSuperAdmin =
    user?.roles?.some(
      (r) => r.name === "SUPER_ADMIN" || r.name === "SUPERADMIN"
    ) ?? false;

  const hasPermission = (permission: string | string[]): boolean => {
    if (!user) return false;
    if (isSuperAdmin) return true;

    if (Array.isArray(permission)) {
      return permission.some((p) => user.permissions?.includes(p));
    }
    return user.permissions?.includes(permission) ?? false;
  };

  const hasAllPermissions = (permissions: string[]): boolean => {
    if (!user) return false;
    if (isSuperAdmin) return true;

    return permissions.every((p) => user.permissions?.includes(p));
  };

  return {
    hasPermission,
    hasAllPermissions,
    isSuperAdmin,
    roles: user?.roles ?? [],
    permissions: user?.permissions ?? [],
  };
}
