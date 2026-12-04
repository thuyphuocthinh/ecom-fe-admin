import { Icon } from "@/components/common/Icon";
import { Button } from "@/components/ui";
import type { NotificationListState } from "../hooks/useNotificationPopover";
import type { AdminNotificationItem } from "../types/notification.types";
import { NotificationItem } from "./NotificationItem";

export interface NotificationPopoverBodyProps {
  listState: NotificationListState;
  items: AdminNotificationItem[];
  unreadOnly: boolean;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onSelect: (item: AdminNotificationItem) => void;
  onRetry: () => void;
  onLoadMore: () => void;
}

export function NotificationPopoverBody({
  listState,
  items,
  unreadOnly,
  hasNextPage,
  isFetchingNextPage,
  onSelect,
  onRetry,
  onLoadMore,
}: NotificationPopoverBodyProps) {
  switch (listState) {
    case "loading":
      return (
        <div
          className="py-10 flex items-center justify-center text-[var(--muted)]"
          role="status"
          aria-label="Đang tải thông báo"
        >
          <span className="w-5 h-5 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
        </div>
      );

    case "error":
      return (
        <div className="py-8 px-4 text-center space-y-2.5">
          <p className="text-xs text-[var(--muted)]">
            Không thể tải danh sách thông báo. Vui lòng thử lại.
          </p>
          <Button type="button" size="sm" variant="secondary" onClick={onRetry}>
            Thử lại
          </Button>
        </div>
      );

    case "empty":
      return (
        <div className="py-10 px-4 text-center space-y-2">
          <div className="w-9 h-9 rounded-full bg-[var(--subtle)] text-[var(--muted)] mx-auto flex items-center justify-center">
            <Icon name="bell" size={16} />
          </div>
          <p className="text-xs font-medium text-[var(--muted)]">
            {unreadOnly ? "Bạn đã đọc hết thông báo" : "Chưa có thông báo nào"}
          </p>
        </div>
      );

    case "ready":
      return (
        <>
          {items.map((item) => (
            <NotificationItem key={item.id} item={item} onSelect={onSelect} />
          ))}
          {hasNextPage && (
            <div className="p-2 text-center bg-[var(--surface)]">
              <Button
                type="button"
                size="sm"
                variant="ghost"
                loading={isFetchingNextPage}
                onClick={onLoadMore}
                className="w-full text-[var(--accent-text)]"
              >
                Tải thêm
              </Button>
            </div>
          )}
        </>
      );
  }
}
