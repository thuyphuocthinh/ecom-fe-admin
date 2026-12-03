export type SupportTicketCategory =
  | "ORDER_ISSUE"
  | "RETURN_REFUND"
  | "PAYMENT"
  | "PRODUCT_INQUIRY"
  | "OTHER";

export type SupportTicketPriority = "NORMAL" | "HIGH" | "URGENT";

export type SupportTicketStatus =
  | "OPEN"
  | "IN_PROGRESS"
  | "WAITING_CUSTOMER"
  | "RESOLVED"
  | "CLOSED";

export type SupportSenderType = "CUSTOMER" | "STAFF" | "SYSTEM";

export interface SupportParticipant {
  id: string;
  displayName: string | null;
  email: string | null;
}

export interface SupportTicketMessage {
  id: string;
  senderType: SupportSenderType;
  senderId: string | null;
  senderName: string;
  body: string;
  attachments?: string[];
  isInternal?: boolean;
  createdAt: string;
}

export interface AdminSupportTicketSummary {
  id: string;
  ticketCode: string;
  orderId: string | null;
  aiSessionId: string | null;
  subject: string;
  category: SupportTicketCategory;
  priority: SupportTicketPriority;
  status: SupportTicketStatus;
  version: number;
  aiHandoverSummary: string | null;
  customer: SupportParticipant;
  assignedTo: SupportParticipant | null;
  messageCount: number;
  lastRepliedAt: string | null;
  resolvedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminSupportTicketDetail extends AdminSupportTicketSummary {
  messages: SupportTicketMessage[];
}

export interface ListAdminSupportTicketsParams {
  status?: SupportTicketStatus | "";
  category?: SupportTicketCategory | "";
  priority?: SupportTicketPriority | "";
  unassignedOnly?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}

export interface StaffReplyTicketPayload {
  body: string;
  nextStatus?: SupportTicketStatus;
  isInternal?: boolean;
  attachments?: string[];
  expectedVersion?: number;
}

export interface UpdateSupportTicketPayload {
  status?: SupportTicketStatus;
  priority?: SupportTicketPriority;
  assignedToId?: string | null;
  expectedVersion?: number;
}
