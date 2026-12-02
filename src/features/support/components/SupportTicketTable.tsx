import { Icon } from "@/components/common/Icon";
import { Badge, Pagination, Table } from "@/components/ui";
import { formatDateTime } from "@/utils/format";
import {
  SUPPORT_CATEGORY_LABELS,
  SUPPORT_PRIORITY_LABELS,
  SUPPORT_PRIORITY_TONES,
  SUPPORT_STATUS_LABELS,
  SUPPORT_STATUS_TONES,
} from "../constants/support.constants";
import type { AdminSupportTicketSummary } from "../types/support.types";

export interface SupportTicketTableProps {
  items: AdminSupportTicketSummary[];
  page: number;
  limit: number;
  total: number;
  isLoading: boolean;
  hasActiveFilters: boolean;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  onSelectTicket: (ticketId: string) => void;
}

export function SupportTicketTable({
  items,
  page,
  limit,
  total,
  isLoading,
  hasActiveFilters,
  onPageChange,
  onLimitChange,
  onSelectTicket,
}: SupportTicketTableProps) {
  return (
    <div className="rounded-lg border border-[var(--line)] bg-[var(--surface)] overflow-hidden">
      <Table.Root items={items}>
        <Table.Container>
          <Table.Header>
            <Table.Head>Mã phiếu</Table.Head>
            <Table.Head>Vấn đề &amp; Khách hàng</Table.Head>
            <Table.Head>Danh mục / Ưu tiên</Table.Head>
            <Table.Head>Phụ trách</Table.Head>
            <Table.Head>Trạng thái</Table.Head>
            <Table.Head>Cập nhật</Table.Head>
          </Table.Header>

          <Table.Body>
            {isLoading ? (
              <tr>
                <td
                  colSpan={6}
                  className="py-12 text-center text-[13px] text-[var(--muted)]"
                >
                  Đang tải danh sách phiếu hỗ trợ…
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="py-12 text-center text-[13px] text-[var(--muted)]"
                >
                  {hasActiveFilters
                    ? "Không có phiếu hỗ trợ nào phù hợp bộ lọc hiện tại."
                    : "Chưa có phiếu hỗ trợ nào từ khách hàng."}
                </td>
              </tr>
            ) : (
              items.map((ticket) => (
                <Table.Row
                  key={ticket.id}
                  onClick={() => onSelectTicket(ticket.id)}
                  className="cursor-pointer"
                >
                  <Table.Cell>
                    <div className="font-mono text-xs font-semibold text-[var(--accent-text)]">
                      #{ticket.ticketCode}
                    </div>
                    {ticket.aiHandoverSummary && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-[var(--muted)] mt-0.5">
                        <Icon name="bot" size={12} />
                        Từ AI
                      </span>
                    )}
                  </Table.Cell>

                  <Table.Cell>
                    <div className="font-medium text-[13px] text-[var(--fg)] line-clamp-1">
                      {ticket.subject}
                    </div>
                    <div className="text-xs text-[var(--muted)] mt-0.5">
                      {ticket.customer.displayName ||
                        ticket.customer.email ||
                        "Khách hàng"}
                      {ticket.customer.email
                        ? ` · ${ticket.customer.email}`
                        : ""}
                      {` · ${ticket.messageCount} tin`}
                    </div>
                  </Table.Cell>

                  <Table.Cell>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge tone="neutral">
                        {SUPPORT_CATEGORY_LABELS[ticket.category]}
                      </Badge>
                      <Badge tone={SUPPORT_PRIORITY_TONES[ticket.priority]}>
                        {SUPPORT_PRIORITY_LABELS[ticket.priority]}
                      </Badge>
                    </div>
                  </Table.Cell>

                  <Table.Cell>
                    <span className="text-xs text-[var(--fg)]">
                      {ticket.assignedTo
                        ? ticket.assignedTo.displayName ||
                          ticket.assignedTo.email
                        : "—"}
                    </span>
                  </Table.Cell>

                  <Table.Cell>
                    <Badge tone={SUPPORT_STATUS_TONES[ticket.status]}>
                      {SUPPORT_STATUS_LABELS[ticket.status]}
                    </Badge>
                  </Table.Cell>

                  <Table.Cell>
                    <span className="text-xs text-[var(--muted)] tabular-nums">
                      {formatDateTime(ticket.updatedAt)}
                    </span>
                  </Table.Cell>
                </Table.Row>
              ))
            )}
          </Table.Body>
        </Table.Container>
      </Table.Root>

      {total > 0 && (
        <div className="border-t border-[var(--line)] px-4 py-3">
          <Pagination
            page={page}
            limit={limit}
            total={total}
            onPageChange={onPageChange}
            onLimitChange={onLimitChange}
          />
        </div>
      )}
    </div>
  );
}
