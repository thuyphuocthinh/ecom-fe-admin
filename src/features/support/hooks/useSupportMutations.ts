import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryKeys } from "@/constants/queryKeys";
import { supportService } from "../services/support.service";
import type {
  StaffReplyTicketPayload,
  UpdateSupportTicketPayload,
} from "../types/support.types";

export function useSupportMutations() {
  const queryClient = useQueryClient();

  const invalidateAll = () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.support.all });
  };

  const claimTicket = useMutation({
    mutationFn: (id: string) => supportService.claimTicket(id),
    onSuccess: (ticket) => {
      queryClient.setQueryData(queryKeys.support.detail(ticket.id), ticket);
      toast.success(`Đã nhận xử lý phiếu #${ticket.ticketCode}`);
    },
    onSettled: invalidateAll,
  });

  const replyTicket = useMutation({
    mutationFn: (input: { id: string; payload: StaffReplyTicketPayload }) =>
      supportService.replyTicket(input.id, input.payload),
    onSuccess: (ticket, variables) => {
      queryClient.setQueryData(queryKeys.support.detail(ticket.id), ticket);
      toast.success(
        variables.payload.isInternal
          ? `Đã lưu ghi chú nội bộ cho phiếu #${ticket.ticketCode}`
          : `Đã gửi phản hồi & email thông báo cho phiếu #${ticket.ticketCode}`,
      );
    },
    onSettled: invalidateAll,
  });

  const updateTicket = useMutation({
    mutationFn: (input: { id: string; payload: UpdateSupportTicketPayload }) =>
      supportService.updateTicket(input.id, input.payload),
    onSuccess: (ticket) => {
      queryClient.setQueryData(queryKeys.support.detail(ticket.id), ticket);
      toast.success(`Đã cập nhật phiếu #${ticket.ticketCode}`);
    },
    onSettled: invalidateAll,
  });

  return { claimTicket, replyTicket, updateTicket };
}
