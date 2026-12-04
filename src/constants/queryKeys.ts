/**
 * Centralized Query Key Factory for TanStack Query.
 * Follows the query key factory pattern established in apps/shell
 * for consistent caching, type-safety, and predictable invalidation.
 */
export const queryKeys = {
  auth: {
    all: ["admin", "auth"] as const,
    me: () => [...queryKeys.auth.all, "me"] as const,
  },
  dashboard: {
    all: ["admin", "dashboard"] as const,
    stats: (range: number) => [...queryKeys.dashboard.all, "stats", range] as const,
  },
  products: {
    all: ["admin", "products"] as const,
    list: (filters?: unknown) =>
      [...queryKeys.products.all, "list", (filters ?? {}) as object] as const,
    counts: () => [...queryKeys.products.all, "counts"] as const,
    detail: (id: string) => [...queryKeys.products.all, "detail", id] as const,
  },
  categories: {
    all: ["admin", "categories"] as const,
    tree: () => [...queryKeys.categories.all, "tree"] as const,
    list: () => [...queryKeys.categories.all, "list"] as const,
    detail: (id: string) => [...queryKeys.categories.all, "detail", id] as const,
  },
  orders: {
    all: ["admin", "orders"] as const,
    list: (filters?: unknown) =>
      [...queryKeys.orders.all, "list", (filters ?? {}) as object] as const,
    counts: () => [...queryKeys.orders.all, "counts"] as const,
    detail: (id: string) => [...queryKeys.orders.all, "detail", id] as const,
  },
  inventory: {
    all: ["admin", "inventory"] as const,
    list: (filters?: unknown) =>
      [...queryKeys.inventory.all, "list", (filters ?? {}) as object] as const,
    stats: () => [...queryKeys.inventory.all, "stats"] as const,
  },
  users: {
    all: ["admin", "users"] as const,
    list: (filters?: unknown) =>
      [...queryKeys.users.all, "list", (filters ?? {}) as object] as const,
    counts: () => [...queryKeys.users.all, "counts"] as const,
    detail: (id: string) => [...queryKeys.users.all, "detail", id] as const,
  },
  vouchers: {
    all: ["admin", "vouchers"] as const,
    list: (filters?: unknown) =>
      [...queryKeys.vouchers.all, "list", (filters ?? {}) as object] as const,
    counts: () => [...queryKeys.vouchers.all, "counts"] as const,
    kpis: () => [...queryKeys.vouchers.all, "kpis"] as const,
    detail: (id: string) => [...queryKeys.vouchers.all, "detail", id] as const,
  },
  backups: {
    all: ["admin", "backups"] as const,
    list: (params?: unknown) =>
      [...queryKeys.backups.all, "list", (params ?? {}) as object] as const,
  },
  roles: {
    all: ["admin", "roles"] as const,
    list: () => [...queryKeys.roles.all, "list"] as const,
    detail: (id: string) => [...queryKeys.roles.all, "detail", id] as const,
  },
  staff: {
    all: ["admin", "staff"] as const,
    list: (filters?: unknown) =>
      [...queryKeys.staff.all, "list", (filters ?? {}) as object] as const,
    counts: () => [...queryKeys.staff.all, "counts"] as const,
    detail: (id: string) => [...queryKeys.staff.all, "detail", id] as const,
  },
  permissions: {
    all: ["admin", "permissions"] as const,
    list: () => [...queryKeys.permissions.all, "list"] as const,
  },
  knowledge: {
    all: ["admin", "knowledge"] as const,
    list: (filters?: unknown) =>
      [...queryKeys.knowledge.all, "list", (filters ?? {}) as object] as const,
    detail: (id: string) =>
      [...queryKeys.knowledge.all, "detail", id] as const,
  },
  support: {
    all: ["admin", "support"] as const,
    lists: () => [...queryKeys.support.all, "list"] as const,
    list: (filters?: unknown) =>
      [...queryKeys.support.lists(), (filters ?? {}) as object] as const,
    counts: () => [...queryKeys.support.all, "counts"] as const,
    detail: (id: string) => [...queryKeys.support.all, "detail", id] as const,
  },
  ai: {
    all: ["admin", "ai"] as const,
    sessionLists: () => [...queryKeys.ai.all, "sessions"] as const,
    sessions: (filters?: unknown) =>
      [...queryKeys.ai.sessionLists(), (filters ?? {}) as object] as const,
  },
  notifications: {
    all: ["admin", "notifications"] as const,
    lists: () => [...queryKeys.notifications.all, "list"] as const,
    list: (filters: { category?: string; unreadOnly?: boolean } = {}) =>
      [...queryKeys.notifications.lists(), filters] as const,
    unreadCount: () => [...queryKeys.notifications.all, "unread-count"] as const,
  },
} as const;
