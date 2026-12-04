import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Icon } from "@/components/common/Icon";
import {
  Badge,
  Button,
  Drawer,
  ImageAttachmentList,
  ImageUploader,
  Select,
  Textarea,
} from "@/components/ui";
import { useStaffQuery } from "@/features/staff/hooks/useStaffQuery";
import { ApiError } from "@/libs/api";
import { uploadService } from "@/services/upload.service";
import { formatDateTime } from "@/utils/format";
import {
  SUPPORT_CATEGORY_LABELS,
  SUPPORT_PRIORITY_LABELS,
  SUPPORT_PRIORITY_TONES,
  SUPPORT_STATUS_LABELS,
  SUPPORT_STATUS_TONES,
} from "../constants/support.constants";
import { useSupportMutations } from "../hooks/useSupportMutations";
import { useSupportTicketDetailQuery } from "../hooks/useSupportQueries";
import {
  staffReplyTicketSchema,
  type StaffReplyTicketFormValues,
} from "../schemas/support.schema";
import type {
  SupportTicketPriority,
  SupportTicketStatus,
} from "../types/support.types";

export interface SupportTicketDrawerProps {
  ticketId: string | null;
  canWrite: boolean;
  onClose: () => void;
}

const STATUS_OPTIONS: Array<{ value: SupportTicketStatus; label: string }> = [
  { value: "OPEN", label: SUPPORT_STATUS_LABELS.OPEN },
  { value: "IN_PROGRESS", label: SUPPORT_STATUS_LABELS.IN_PROGRESS },
  { value: "WAITING_CUSTOMER", label: SUPPORT_STATUS_LABELS.WAITING_CUSTOMER },
  { value: "RESOLVED", label: SUPPORT_STATUS_LABELS.RESOLVED },
  { value: "CLOSED", label: SUPPORT_STATUS_LABELS.CLOSED },
];

const PRIORITY_OPTIONS: Array<{ value: SupportTicketPriority; label: string }> =
  [
    { value: "NORMAL", label: SUPPORT_PRIORITY_LABELS.NORMAL },
    { value: "HIGH", label: SUPPORT_PRIORITY_LABELS.HIGH },
    { value: "URGENT", label: SUPPORT_PRIORITY_LABELS.URGENT },
  ];

function getInitial(name: string): string {
  const trimmed = name.trim();
  return trimmed ? trimmed.charAt(0).toUpperCase() : "K";
}

export function SupportTicketDrawer({
  ticketId,
  canWrite,
  onClose,
}: SupportTicketDrawerProps) {
  const { data: ticket, isLoading, isError, refetch } =
    useSupportTicketDetailQuery(ticketId);
  const { claimTicket, replyTicket, updateTicket } = useSupportMutations();
  const [isInternal, setIsInternal] = useState(false);
  const [attachments, setAttachments] = useState<string[]>([]);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const messageCount = ticket?.messages.length ?? 0;

  useEffect(() => {
    const el = messagesContainerRef.current;
    if (!el || messageCount === 0) return;
    el.scrollTop = el.scrollHeight;
  }, [ticket?.id, messageCount]);

  const { data: staffPage } = useStaffQuery(
    { status: "ACTIVE", limit: 100 },
    { enabled: canWrite && Boolean(ticketId) },
  );

  const assigneeOptions = useMemo(
    () => [
      { value: "", label: "Chưa phân công (hàng đợi)" },
      ...(staffPage?.items ?? []).map((s) => ({
        value: s.id,
        label: `${s.name || s.email} (${s.roleName || s.role})`,
      })),
    ],
    [staffPage],
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<StaffReplyTicketFormValues>({
    resolver: zodResolver(staffReplyTicketSchema),
    mode: "onTouched",
    defaultValues: { body: "" },
  });

  useEffect(() => {
    reset({ body: "" });
    setIsInternal(false);
    setAttachments([]);
  }, [ticketId, reset]);

  const onSubmitReply = async (values: StaffReplyTicketFormValues) => {
    if (!ticket) return;
    try {
      await replyTicket.mutateAsync({
        id: ticket.id,
        payload: {
          body: values.body,
          isInternal,
          attachments: attachments.length > 0 ? attachments : undefined,
          expectedVersion: ticket.version,
        },
      });
      reset({ body: "" });
      setAttachments([]);
    } catch {
      // Backend error is intercepted by api.onError and displayed as toast
    }
  };

  return (
    <Drawer
      isOpen={Boolean(ticketId)}
      onClose={onClose}
      size="lg"
      title={ticket ? `Phiếu #${ticket.ticketCode}` : "Chi tiết phiếu hỗ trợ"}
      subtitle={ticket?.subject}
      badge={
        ticket ? (
          <Badge tone={SUPPORT_STATUS_TONES[ticket.status]}>
            {SUPPORT_STATUS_LABELS[ticket.status]}
          </Badge>
        ) : undefined
      }
      footer={
        canWrite && ticket && ticket.status !== "CLOSED" ? (
          <form
            onSubmit={handleSubmit(onSubmitReply)}
            noValidate
            className="space-y-2.5 w-full"
          >
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsInternal(false)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  !isInternal
                    ? "bg-[var(--accent)] text-white"
                    : "bg-[var(--bg)] text-[var(--muted)] border border-[var(--line)]"
                }`}
              >
                Phản hồi khách
              </button>
              <button
                type="button"
                onClick={() => setIsInternal(true)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  isInternal
                    ? "bg-[var(--warn-bg)] text-[var(--warn)] border border-[var(--warn)]/40"
                    : "bg-[var(--bg)] text-[var(--muted)] border border-[var(--line)]"
                }`}
              >
                Ghi chú nội bộ
              </button>
            </div>

            <Textarea
              rows={2}
              placeholder={
                isInternal
                  ? "Nhập ghi chú nội bộ (chỉ nhân viên CSKH thấy, không gửi khách)..."
                  : "Nhập phản hồi gửi khách hàng..."
              }
              className={
                isInternal
                  ? "bg-[var(--warn-bg)]/50 border-[var(--warn)]/40"
                  : ""
              }
              error={errors.body?.message}
              {...register("body")}
            />

            <ImageUploader
              urls={attachments}
              disabled={replyTicket.isPending || isSubmitting}
              maxCount={5}
              onChange={setAttachments}
              onUpload={async (file) => {
                const uploaded = await uploadService.uploadImage(
                  file,
                  "support-tickets",
                  { silent: true },
                );
                return uploaded.url;
              }}
              onLimitReached={(max) =>
                toast.warning(`Tối đa ${max} ảnh đính kèm mỗi tin nhắn`)
              }
              extractErrorMessage={(err) =>
                err instanceof ApiError
                  ? err.userMessage
                  : err instanceof Error
                    ? err.message
                    : "Không thể tải ảnh lên lúc này."
              }
            />

            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] text-[var(--muted)]">
                {isInternal
                  ? "Không gửi email & giữ nguyên trạng thái phiếu"
                  : "Tự động gửi email & chuyển sang Chờ khách phản hồi"}
              </span>
              <Button
                type="submit"
                variant={isInternal ? "secondary" : "primary"}
                size="sm"
                loading={replyTicket.isPending || isSubmitting}
              >
                <Icon name="send" size={14} />
                {isInternal ? "Lưu ghi chú nội bộ" : "Gửi phản hồi"}
              </Button>
            </div>
          </form>
        ) : undefined
      }
    >
      {isLoading && (
        <div className="py-12 text-center text-xs text-[var(--muted)]">
          Đang tải chi tiết phiếu hỗ trợ…
        </div>
      )}

      {!isLoading && (isError || !ticket) && (
        <div className="py-12 text-center space-y-3">
          <p className="text-xs text-[var(--muted)]">
            Không tìm thấy phiếu hỗ trợ hoặc đã có lỗi xảy ra.
          </p>
          <div className="flex items-center justify-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => void refetch()}
            >
              Thử lại
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={onClose}>
              Đóng
            </Button>
          </div>
        </div>
      )}

      {!isLoading && !isError && ticket && (
        <div className="space-y-4 text-xs">
          {/* Thông tin phiếu & Trạng thái / Ưu tiên / Người phụ trách */}
          <div className="rounded-lg border border-[var(--line)] bg-[var(--bg)] p-3.5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-0.5 min-w-0">
                <div className="font-semibold text-[13px] text-[var(--fg)]">
                  {ticket.customer.displayName ||
                    ticket.customer.email ||
                    "Khách hàng"}
                </div>
                {ticket.customer.email && (
                  <div className="text-[11.5px] text-[var(--muted)]">
                    {ticket.customer.email}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <Badge tone="neutral">
                  {SUPPORT_CATEGORY_LABELS[ticket.category]}
                </Badge>
                <Badge tone={SUPPORT_PRIORITY_TONES[ticket.priority]}>
                  {SUPPORT_PRIORITY_LABELS[ticket.priority]}
                </Badge>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[var(--line)]">
              <div className="text-[12px]">
                <span className="text-[var(--muted)]">Phụ trách: </span>
                <span className="font-medium text-[var(--fg)]">
                  {ticket.assignedTo
                    ? ticket.assignedTo.displayName || ticket.assignedTo.email
                    : "Chưa có nhân viên nhận"}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {ticket.orderId && (
                  <Link
                    to={`/orders?q=${encodeURIComponent(ticket.orderId)}`}
                    className="font-mono text-[var(--accent-text)] hover:underline"
                  >
                    Đơn #{ticket.orderId}
                  </Link>
                )}
                {canWrite &&
                  !ticket.assignedTo &&
                  ticket.status !== "CLOSED" && (
                    <Button
                      variant="secondary"
                      size="sm"
                      loading={claimTicket.isPending}
                      onClick={() => claimTicket.mutate(ticket.id)}
                    >
                      Nhận xử lý
                    </Button>
                  )}
              </div>
            </div>

            {canWrite && ticket.status !== "CLOSED" && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2.5 border-t border-[var(--line)]">
                <Select
                  label="Trạng thái phiếu"
                  value={ticket.status}
                  disabled={updateTicket.isPending}
                  onChange={(e) =>
                    updateTicket.mutate({
                      id: ticket.id,
                      payload: {
                        status: e.target.value as SupportTicketStatus,
                        expectedVersion: ticket.version,
                      },
                    })
                  }
                  options={STATUS_OPTIONS}
                />
                <Select
                  label="Độ ưu tiên"
                  value={ticket.priority}
                  disabled={updateTicket.isPending}
                  onChange={(e) =>
                    updateTicket.mutate({
                      id: ticket.id,
                      payload: {
                        priority: e.target.value as SupportTicketPriority,
                        expectedVersion: ticket.version,
                      },
                    })
                  }
                  options={PRIORITY_OPTIONS}
                />
                <Select
                  label="Người phụ trách"
                  value={ticket.assignedTo?.id ?? ""}
                  disabled={updateTicket.isPending}
                  onChange={(e) =>
                    updateTicket.mutate({
                      id: ticket.id,
                      payload: {
                        assignedToId: e.target.value || null,
                        expectedVersion: ticket.version,
                      },
                    })
                  }
                  options={assigneeOptions}
                />
              </div>
            )}
          </div>

          {/* Tóm tắt hội thoại bàn giao từ AI */}
          {ticket.aiHandoverSummary && (
            <div className="rounded-lg border border-[var(--accent)]/25 bg-[var(--accent-soft)] p-3 space-y-1.5">
              <div className="flex items-center gap-1.5 font-semibold text-[var(--accent-text)]">
                <Icon name="bot" size={14} />
                <span>Tóm tắt hội thoại bàn giao từ AI</span>
              </div>
              <p className="whitespace-pre-wrap text-xs text-[var(--fg)] leading-relaxed">
                {ticket.aiHandoverSummary}
              </p>
            </div>
          )}

          {/* Luồng tin nhắn dạng chat bubble rõ ràng (Khách trái · CSKH phải · Nội bộ vàng) */}
          <div className="space-y-2.5">
            <div className="text-[11.5px] font-semibold text-[var(--muted)]">
              Lịch sử trao đổi ({ticket.messages.length})
            </div>

            <div
              ref={messagesContainerRef}
              role="log"
              aria-label="Lịch sử trao đổi"
              tabIndex={0}
              className="max-h-[min(420px,46dvh)] overflow-y-auto overscroll-contain rounded-lg border border-[var(--line)] bg-[var(--subtle)]/25 p-3 space-y-3.5"
            >
              {ticket.messages.map((msg) => {
                if (msg.isInternal) {
                  return (
                    <div
                      key={msg.id}
                      className="flex flex-col items-end gap-1"
                    >
                      <div className="flex items-center gap-1.5 text-[11px] text-[var(--muted)]">
                        <span>{formatDateTime(msg.createdAt)}</span>
                        <span className="font-semibold text-[var(--fg)]">
                          {msg.senderName}
                        </span>
                        <Badge tone="warn">Nội bộ</Badge>
                      </div>
                      <div className="max-w-[84%] rounded-2xl rounded-tr-xs bg-[var(--warn-bg)] border border-[var(--warn)]/35 text-[var(--fg)] px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap break-words">
                        {msg.body}
                        <ImageAttachmentList
                          urls={msg.attachments}
                          className="mt-2 gap-1.5"
                        />
                      </div>
                    </div>
                  );
                }

                const isStaff = msg.senderType === "STAFF";
                if (isStaff) {
                  return (
                    <div
                      key={msg.id}
                      className="flex flex-col items-end gap-1"
                    >
                      <div className="flex items-center gap-1.5 text-[11px] text-[var(--muted)]">
                        <span>{formatDateTime(msg.createdAt)}</span>
                        <span className="font-semibold text-[var(--fg)]">
                          {msg.senderName}
                        </span>
                        <span className="rounded-full bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--accent-text)]">
                          CSKH
                        </span>
                      </div>
                      <div className="max-w-[84%] rounded-2xl rounded-tr-xs bg-[var(--accent)] text-white px-3.5 py-2.5 text-[13px] leading-relaxed shadow-xs whitespace-pre-wrap break-words">
                        {msg.body}
                        <ImageAttachmentList
                          urls={msg.attachments}
                          className="mt-2 gap-1.5"
                        />
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={msg.id} className="flex items-start gap-2.5">
                    <div className="size-7 rounded-full bg-[var(--bg)] border border-[var(--line)] text-[11px] font-semibold text-[var(--fg)] flex items-center justify-center shrink-0 mt-4">
                      {getInitial(msg.senderName)}
                    </div>
                    <div className="max-w-[84%] space-y-1">
                      <div className="flex items-center gap-2 text-[11px]">
                        <span className="font-semibold text-[var(--fg)]">
                          {msg.senderName}
                        </span>
                        <span className="text-[var(--muted)]">
                          {formatDateTime(msg.createdAt)}
                        </span>
                      </div>
                      <div className="rounded-2xl rounded-tl-xs bg-[var(--bg)] border border-[var(--line)] px-3.5 py-2.5 text-[13px] text-[var(--fg)] leading-relaxed whitespace-pre-wrap break-words">
                        {msg.body}
                        <ImageAttachmentList
                          urls={msg.attachments}
                          className="mt-2 gap-1.5"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </Drawer>
  );
}
