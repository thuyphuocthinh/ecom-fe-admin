import {
  ADMIN_NOTIFICATION_ROUTE_MAPPERS,
  type AdminNotificationRouteInput,
} from "../constants/notification.constants";

export function resolveAdminNotificationRoute(
  item: AdminNotificationRouteInput,
): string {
  return ADMIN_NOTIFICATION_ROUTE_MAPPERS[item.targetType]?.(item) ?? "/";
}
