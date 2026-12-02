import {
  api,
  createIdempotencyKey,
  toPagedList,
  type PagedList,
} from "@/libs/api";
import type {
  AdminSupportTicketDetail,
  AdminSupportTicketSummary,
  ListAdminSupportTicketsParams,
  StaffReplyTicketPayload,
  UpdateSupportTicketPayload,
} from "../types/support.types";

export const supportService = {
  async listTickets(
    params: ListAdminSupportTicketsParams = {},
  ): Promise<PagedList<AdminSupportTicketSummary>> {
    const res = await api.get("/admin/support/tickets", {
      query: {
        status: params.status || undefined,
        category: params.category || undefined,
        priority: params.priority || undefined,
        unassignedOnly: params.unassignedOnly ? true : undefined,
        search: params.search?.trim() || undefined,
        page: params.page,
        limit: params.limit,
      },
    });
    return toPagedList(res, params);
  },

  async getCounts(): Promise<Record<string, number>> {
    const res = await api.get("/admin/support/tickets/counts");
    return res.data;
  },

  async getDetail(id: string): Promise<AdminSupportTicketDetail> {
    const res = await api.get("/admin/support/tickets/{id}", {
      params: { id },
    });
    return res.data;
  },

  async claimTicket(id: string): Promise<AdminSupportTicketDetail> {
    const res = await api.post("/admin/support/tickets/{id}/claim", {
      params: { id },
      idempotencyKey: createIdempotencyKey(),
    });
    return res.data;
  },

  async replyTicket(
    id: string,
    payload: StaffReplyTicketPayload,
  ): Promise<AdminSupportTicketDetail> {
    const res = await api.post("/admin/support/tickets/{id}/reply", {
      params: { id },
      body: payload,
      idempotencyKey: createIdempotencyKey(),
    });
    return res.data;
  },

  async updateTicket(
    id: string,
    payload: UpdateSupportTicketPayload,
  ): Promise<AdminSupportTicketDetail> {
    const res = await api.patch("/admin/support/tickets/{id}", {
      params: { id },
      body: payload,
    });
    return res.data;
  },
};
