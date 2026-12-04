import { Icon } from "@/components/common/Icon";
import { Button } from "@/components/ui";
import { ADMIN_NOTIFICATION_FILTER_TABS } from "../constants/notification.constants";
import { useNotificationPopover } from "../hooks/useNotificationPopover";
import { NotificationPopoverBody } from "./NotificationPopoverBody";

export function NotificationBell() {
  const {
    containerRef,
    isOpen,
    popoverLayout,
    toggleOpen,
    activeTab,
    setActiveTab,
    unreadOnly,
    toggleUnreadOnly,
    unreadCount,
    badgeLabel,
    buttonAriaLabel,
    items,
    listState,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    refetch,
    markAllRead,
    isMarkingAll,
    handleSelectItem,
  } = useNotificationPopover();

  return (
    <div ref={containerRef} className="relative">
      <Button
        type="button"
        variant="icon"
        size="icon-sm"
        shape="control"
        aria-label={buttonAriaLabel}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        onClick={toggleOpen}
        className="relative"
      >
        <Icon name="bell" className="w-4 h-4" />
        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="tabular-nums absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[var(--bad)] text-white text-[10px] font-bold inline-flex items-center justify-center leading-none ring-2 ring-[var(--surface)]"
          >
            {badgeLabel}
          </span>
        )}
      </Button>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Hộp thông báo quản trị"
          style={
            popoverLayout.left !== undefined
              ? { width: popoverLayout.width, left: popoverLayout.left }
              : undefined
          }
          className={`absolute top-full mt-2 w-[min(380px,calc(100vw-1.5rem))] max-w-[calc(100vw-1.5rem)] rounded-xl bg-[var(--surface)] border border-[var(--line-strong)] shadow-xl z-50 overflow-hidden ${
            popoverLayout.left === undefined ? "right-0" : ""
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-3.5 py-2.5 border-b border-[var(--line)]">
            <h2 className="text-xs font-semibold text-[var(--fg)]">
              Thông báo
            </h2>
            <div className="flex items-center gap-1 flex-wrap">
              <Button
                type="button"
                size="sm"
                shape="pill"
                variant={unreadOnly ? "primary" : "ghost"}
                aria-pressed={unreadOnly}
                onClick={toggleUnreadOnly}
                className="h-6 px-2 text-[11px] whitespace-nowrap"
              >
                Chưa đọc
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                loading={isMarkingAll}
                disabled={unreadCount === 0}
                onClick={markAllRead}
                className="h-6 px-2 text-[11px] text-[var(--accent-text)] whitespace-nowrap"
              >
                Đánh dấu tất cả đã đọc
              </Button>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Lọc loại thông báo"
            className="flex items-center gap-1 px-3 py-2 border-b border-[var(--line)] bg-[var(--subtle)]/50 overflow-x-auto"
          >
            {ADMIN_NOTIFICATION_FILTER_TABS.map((tab) => {
              const isSelected = activeTab === tab.key;
              return (
                <Button
                  key={tab.key}
                  type="button"
                  role="tab"
                  size="sm"
                  shape="pill"
                  variant={isSelected ? "primary" : "secondary"}
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(tab.key)}
                  className="h-6 px-2.5 text-[11px] shrink-0 whitespace-nowrap"
                >
                  {tab.label}
                </Button>
              );
            })}
          </div>

          <div className="max-h-[min(380px,calc(100dvh-10rem))] overflow-y-auto divide-y divide-[var(--line)]">
            <NotificationPopoverBody
              listState={listState}
              items={items}
              unreadOnly={unreadOnly}
              hasNextPage={hasNextPage}
              isFetchingNextPage={isFetchingNextPage}
              onSelect={handleSelectItem}
              onRetry={refetch}
              onLoadMore={fetchNextPage}
            />
          </div>
        </div>
      )}
    </div>
  );
}
