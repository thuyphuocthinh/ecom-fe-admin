import { useState } from "react";
import { Icon } from "@/components/common/Icon";
import { Button, StatusTabs } from "@/components/ui";
import { PERMISSIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { useUrlSelection } from "@/hooks/useUrlSelection";
import { SupportFilterBar } from "../components/SupportFilterBar";
import { SupportTicketDrawer } from "../components/SupportTicketDrawer";
import { SupportTicketTable } from "../components/SupportTicketTable";
import { SUPPORT_STATUS_TABS } from "../constants/support.constants";
import {
  useSupportCountsQuery,
  useSupportTicketsQuery,
} from "../hooks/useSupportQueries";
import type {
  SupportTicketCategory,
  SupportTicketPriority,
  SupportTicketStatus,
} from "../types/support.types";

export function SupportTicketsPage() {
  const { hasPermission } = usePermission();
  const canWrite = hasPermission(PERMISSIONS.support.write);

  const [status, setStatus] = useState<SupportTicketStatus | "">("");
  const [category, setCategory] = useState<SupportTicketCategory | "">("");
  const [priority, setPriority] = useState<SupportTicketPriority | "">("");
  const [unassignedOnly, setUnassignedOnly] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [selectedTicketId, setSelectedTicketId] = useUrlSelection("ticketId");

  const { data: counts } = useSupportCountsQuery();
  const { data, isLoading, isError, isFetching, refetch } =
    useSupportTicketsQuery({
      status,
      category,
      priority,
      unassignedOnly,
      search,
      page,
      limit,
    });

  const hasActiveFilters = Boolean(
    search || category || priority || unassignedOnly,
  );

  const resetFilters = () => {
    setSearch("");
    setCategory("");
    setPriority("");
    setUnassignedOnly(false);
    setPage(1);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[var(--fg)]">
            Hỗ trợ khách hàng (CSKH)
          </h1>
          <p className="text-[13px] text-[var(--muted)] mt-0.5">
            Tiếp nhận phiếu chuyển giao từ Trợ lý AI hoặc khách hàng gửi trực
            tiếp, phản hồi kèm gửi email tự động.
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          loading={isFetching && !isLoading}
          onClick={() => void refetch()}
        >
          <Icon name="rotate-ccw" size={14} />
          Làm mới
        </Button>
      </div>

      <StatusTabs
        tabs={SUPPORT_STATUS_TABS}
        activeKey={status}
        onTabChange={(next) => {
          setStatus(next);
          setPage(1);
        }}
        getBadgeCount={(key) => counts?.[key]}
      />

      <SupportFilterBar
        search={search}
        category={category}
        priority={priority}
        unassignedOnly={unassignedOnly}
        hasActiveFilters={hasActiveFilters}
        onSearchChange={(q) => {
          setSearch(q);
          setPage(1);
        }}
        onCategoryChange={(next) => {
          setCategory(next);
          setPage(1);
        }}
        onPriorityChange={(next) => {
          setPriority(next);
          setPage(1);
        }}
        onToggleUnassigned={() => {
          setUnassignedOnly((v) => !v);
          setPage(1);
        }}
        onReset={resetFilters}
      />

      {isError ? (
        <div className="rounded-lg border border-[var(--bad)]/30 bg-[var(--bad-bg)] p-6 text-center space-y-2">
          <p className="text-sm text-[var(--bad)]">
            Không thể tải danh sách phiếu hỗ trợ.
          </p>
          <Button variant="secondary" size="sm" onClick={() => void refetch()}>
            Thử lại
          </Button>
        </div>
      ) : (
        <SupportTicketTable
          items={data?.items ?? []}
          page={page}
          limit={limit}
          total={data?.total ?? 0}
          isLoading={isLoading}
          hasActiveFilters={hasActiveFilters}
          onPageChange={setPage}
          onLimitChange={(nextLimit) => {
            setLimit(nextLimit);
            setPage(1);
          }}
          onSelectTicket={setSelectedTicketId}
        />
      )}

      <SupportTicketDrawer
        ticketId={selectedTicketId}
        canWrite={canWrite}
        onClose={() => setSelectedTicketId(null)}
      />
    </div>
  );
}
