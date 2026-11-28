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

export interface OpsResultBundle {
  orders?: OpsOrderRowCard[];
  inventory?: OpsInventoryRowCard[];
  kpis?: OpsKpiCardSummary;
}

export interface AiChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  showStarters?: boolean;
  errorMessage?: string;
  resultCards?: OpsResultBundle;
}

export interface AiStreamEventPayload {
  type?: string;
  delta?: string;
  messageId?: string;
  toolName?: string;
  output?: unknown;
  errorText?: string;
  data?: {
    messageId?: string;
    text?: string;
  };
}

export interface AdminAiStreamParams {
  domain: OpsDomain;
  prompt: string;
  sessionId?: string;
  signal: AbortSignal;
  onEvent: (event: AiStreamEventPayload) => void;
  onSessionId: (sessionId: string) => void;
}
