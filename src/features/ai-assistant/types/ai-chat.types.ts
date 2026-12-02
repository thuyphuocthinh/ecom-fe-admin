import type { OpsDomain } from "../constants/ai-assistant.constants";

export interface OpsOrderRowCard {
  id: string;
  orderNumber: string;
  customerName?: string;
  paymentMethod?: string;
  status: string;
  totalAmount?: number;
}

export interface OpsInventoryRowCard {
  id: string;
  skuCode: string;
  productName: string;
  available: number;
  stockStatus?: "LOW" | "OUT" | "OK";
}

export interface OpsKpiCardSummary {
  revenueTotal?: number;
  revenueTrendPercent?: number;
  ordersTotal?: number;
  pendingDispatch?: number;
}

export interface OpsStockRiskRowCard {
  skuId: string;
  skuCode: string;
  productName: string;
  available: number;
  pendingQty: number;
  affectedOrderCount: number;
}

export interface OpsSalesRangeSummaryCard {
  totalOrders: number;
  revenueOrders?: number;
  cancelledOrders?: number;
  cancelRatePercent?: number;
  grossRevenue: number;
  averageOrderValue?: number;
}

export interface OpsTopProductRowCard {
  id: string;
  name: string;
  category?: string;
  soldCount: number;
  revenue: number;
}

export interface OpsOrderCountItem {
  status: string;
  count: number;
}

export interface OpsResultBundle {
  orders?: OpsOrderRowCard[];
  inventory?: OpsInventoryRowCard[];
  kpis?: OpsKpiCardSummary;
  stockRisks?: OpsStockRiskRowCard[];
  salesSummary?: OpsSalesRangeSummaryCard;
  topProducts?: OpsTopProductRowCard[];
  orderCounts?: OpsOrderCountItem[];
}

export interface AiPendingApproval {
  sessionId: string;
  messageId: string;
  toolName: string;
  summary: string;
  preview?: string;
  status: "pending" | "submitting" | "approved" | "rejected";
}

export interface AiUploadedImage {
  url: string;
  mimeType: string;
  sizeBytes: number;
}

export interface AdminAiChatSessionSummary {
  id: string;
  scope: "CUSTOMER" | "ADMIN";
  domain: string | null;
  title: string;
  lastMessagePreview: string | null;
  messageCount: number;
  lastActiveAt: string;
  createdAt: string;
}

export interface AiChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  images?: string[];
  showStarters?: boolean;
  errorMessage?: string;
  resultCards?: OpsResultBundle;
  approval?: AiPendingApproval;
}

export interface AiStreamEventPayload {
  type?: string;
  delta?: string;
  messageId?: string;
  toolCallId?: string;
  toolName?: string;
  output?: unknown;
  errorText?: string;
  data?: {
    messageId?: string;
    sessionId?: string;
    text?: string;
    tool?: string | Record<string, unknown>;
    toolName?: string;
    preview?: unknown;
    friendlySummary?: string;
    summary?: string;
  };
}

export interface AdminAiStreamParams {
  domain: OpsDomain;
  prompt: string;
  sessionId?: string;
  images?: string[];
  signal: AbortSignal;
  onEvent: (event: AiStreamEventPayload) => void;
  onSessionId: (sessionId: string) => void;
}
