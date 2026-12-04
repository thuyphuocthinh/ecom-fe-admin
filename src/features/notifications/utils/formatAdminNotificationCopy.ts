import {
  ADMIN_NOTIFICATION_COPY_MAPPERS,
  type AdminNotificationCopy,
  type AdminNotificationCopyInput,
} from "../constants/notification.constants";

export type { AdminNotificationCopy };

export function formatAdminNotificationCopy(
  item: AdminNotificationCopyInput,
): AdminNotificationCopy {
  return (
    ADMIN_NOTIFICATION_COPY_MAPPERS[item.type]?.(item) ?? {
      title: item.title,
      body: item.body,
    }
  );
}
