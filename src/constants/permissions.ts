/**
 * Centralized RBAC Permissions Registry for Admin Portal.
 * Synchronized with Backend Permission definitions (resource:action).
 */
export const PERMISSIONS = {
  dashboard: {
    read: "dashboard:read",
  },
  orders: {
    read: "orders:read",
    updateStatus: "orders:update_status",
    cancel: "orders:cancel",
    export: "orders:export",
  },
  products: {
    read: "products:read",
    create: "products:create",
    update: "products:update",
    delete: "products:delete",
  },
  categories: {
    read: "categories:read",
    write: "categories:write",
  },
  catalog: {
    import: "catalog:import",
  },
  inventory: {
    read: "inventory:read",
    adjust: "inventory:adjust",
  },
  vouchers: {
    read: "vouchers:read",
    create: "vouchers:create",
    update: "vouchers:update",
    delete: "vouchers:delete",
  },
  users: {
    read: "users:read",
    suspend: "users:suspend",
    assignRole: "users:assign_role",
  },
  roles: {
    read: "roles:read",
    write: "roles:write",
  },
  backups: {
    read: "backups:read",
    create: "backups:create",
  },
  knowledge: {
    read: "knowledge:read",
    write: "knowledge:write",
  },
  support: {
    read: "support:read",
    write: "support:write",
  },
} as const;

type Values<T> = T[keyof T];
type NestedValues<T> = Values<{ [K in keyof T]: Values<T[K]> }>;

/** Union of all valid permission strings in the system */
export type PermissionCode = NestedValues<typeof PERMISSIONS>;
