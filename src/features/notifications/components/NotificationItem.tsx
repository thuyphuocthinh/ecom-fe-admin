import { Icon } from "@/components/common/Icon";
import { Button } from "@/components/ui";
import { cn } from "@/utils/cn";
import { formatRelativeNotificationTime } from "@/utils/format";
import {
  ADMIN_NOTIFICATION_CATEGORY_VISUALS,
  DEFAULT_ADMIN_NOTIFICATION_VISUAL,
} from "../constants/notification.constants";
import type { AdminNotificationItem } from "../types/notification.types";
import { formatAdminNotificationCopy } from "../utils/formatAdminNotificationCopy";

export interface NotificationItemProps {
  item: AdminNotificationItem;
  onSelect: (item: AdminNotificationItem) => void;
}

export function NotificationItem({ item, onSelect }: NotificationItemProps) {
  const isUnread = item.readAt === null;
  const copy = formatAdminNotificationCopy(item);
  const visual =
    ADMIN_NOTIFICATION_CATEGORY_VISUALS[item.category] ??
    DEFAULT_ADMIN_NOTIFICATION_VISUAL;

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      shape="control"
      align="between"
      wrap
      onClick={() => onSelect(item)}
      className={cn(
        "w-full items-start justify-start gap-2.5 px-3.5 py-2.5 h-auto rounded-none text-left font-normal leading-normal",
        isUnread
          ? "bg-[var(--accent-soft)]/55 hover:bg-[var(--accent-soft)]/80"
          : "bg-[var(--surface)] hover:bg-[var(--subtle)]",
      )}
    >
      <span
        className={cn(
          "w-8 h-8 rounded-full shrink-0 inline-flex items-center justify-center mt-0.5",
          visual.badgeClass,
        )}
        aria-hidden="true"
      >
        <Icon name={visual.icon} size={15} />
      </span>

      <span className="min-w-0 flex-1 space-y-0.5 block">
        <span className="flex items-start justify-between gap-2">
          <span
            className={cn(
              "text-xs leading-snug line-clamp-1",
              isUnread
                ? "font-semibold text-[var(--fg)]"
                : "font-medium text-[var(--fg)]/85",
            )}
          >
            {copy.title}
          </span>
          {isUnread && (
            <span
              className="w-2 h-2 rounded-full bg-[var(--accent)] shrink-0 mt-1"
              aria-label="Chưa đọc"
            />
          )}
        </span>

        <span className="block text-[11.5px] text-[var(--muted)] leading-snug line-clamp-2">
          {copy.body}
        </span>

        <span className="block text-[10.5px] text-[var(--muted)]/80 pt-0.5">
          {formatRelativeNotificationTime(item.createdAt)}
        </span>
      </span>
    </Button>
  );
}
