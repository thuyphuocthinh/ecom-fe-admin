import { userMessageFor } from "./error-messages";

export const CLIENT_ERROR_CODES = {
  NETWORK: "NETWORK",
  BAD_RESPONSE: "BAD_RESPONSE",
} as const;

export interface ApiErrorInit {
  status: number;
  code: string;
  message: string;
  errors?: unknown;
  traceId?: string;
  retryAfterSeconds?: number;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly errors?: unknown;
  readonly traceId?: string;
  readonly retryAfterSeconds?: number;
  readonly userMessage: string;

  constructor(init: ApiErrorInit) {
    super(init.message);
    this.name = "ApiError";
    this.status = init.status;
    this.code = init.code;
    this.errors = init.errors;
    this.traceId = init.traceId;
    this.retryAfterSeconds = init.retryAfterSeconds;
    this.userMessage = userMessageFor(init);
  }
}
