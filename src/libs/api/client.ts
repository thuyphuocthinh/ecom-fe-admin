import { ApiError, CLIENT_ERROR_CODES } from "./errors";
import {
  session as sharedSession,
  type Session,
  type TokenPair,
} from "./session";
import type {
  ApiPath,
  ApiResult,
  ApiSuccess,
  CallArgs,
  HttpMethod,
  PageMeta,
  ResponseData,
  UnwrapApiData,
} from "./types";

export interface ApiClientConfig {
  /** Where the API lives. Relative by default, so the Vite proxy (development) or the front gateway (production) handles it. */
  baseUrl?: string;
  fetch?: typeof fetch;
  session?: Session;
}

interface UntypedOptions {
  params?: Record<string, string | number>;
  query?: Record<string, unknown>;
  body?: unknown;
  idempotencyKey?: string;
  turnstileToken?: string;
  signal?: AbortSignal;
  /** The page handles the failure itself: do not report it to the error listeners. */
  silent?: boolean;
}

export interface StreamCallOptions {
  query?: Record<string, unknown>;
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  onEvent: (event: unknown) => void;
  onResponseHeaders?: (headers: Headers) => void;
  silent?: boolean;
}

/** The same sentence is reported once in this many milliseconds (five calls failing together show one message). */
const REPORT_AGAIN_AFTER_MS = 3000;

/** Only an expired access token is worth renewing: a wrong password or a revoked token will not get better. */
const EXPIRED_TOKEN_CODE = "AUTH-002";

/** A token the backend refuses outright (revoked, or not valid): the login is over, there is nothing to renew. */
const DEAD_TOKEN_CODES = new Set(["AUTH-003", "AUTH-004"]);

function isTokenExpired(
  code: string | undefined,
  message: string | undefined,
): boolean {
  if (code === EXPIRED_TOKEN_CODE) return true;
  if (typeof message === "string" && message.toLowerCase().includes("expired")) {
    return true;
  }
  return false;
}

export function createApiClient(config: ApiClientConfig = {}) {
  const baseUrl = (config.baseUrl ?? "/api/v1").replace(/\/+$/, "");
  const session = config.session ?? sharedSession;
  const fetchFn =
    config.fetch ??
    ((...args: Parameters<typeof fetch>) => globalThis.fetch(...args));

  // One renewal at a time: calls that expire together wait for the same one
  let renewing: Promise<boolean> | null = null;

  const errorListeners = new Set<(error: ApiError) => void>();
  const reportedAt = new Map<string, number>();
  // Errors that ended the login: the shell already tells the customer about that, so they are not reported again
  const endedSession = new WeakSet<ApiError>();

  /** Tells every listener about a failed call, once per sentence in a short time. A broken listener hurts nobody. */
  function report(error: ApiError): void {
    const now = Date.now();
    for (const [sentence, at] of reportedAt) {
      if (now - at >= REPORT_AGAIN_AFTER_MS) reportedAt.delete(sentence);
    }
    // Deduplicate repetitive error toasts within REPORT_AGAIN_AFTER_MS
    // Group server 5xx errors by status so dynamic traceIds don't bypass deduplication
    const dedupeKey =
      error.status >= 500
        ? `HTTP_${error.status}`
        : error.code
          ? `${error.code}:${error.status}`
          : error.userMessage.replace(/Mã tham chiếu:.*$/i, "").trim();
    if (reportedAt.has(dedupeKey)) return;
    reportedAt.set(dedupeKey, now);
    for (const listener of errorListeners) {
      try {
        listener(error);
      } catch {
        // The listener's own failure must not change what the call throws
      }
    }
  }

  function onError(listener: (error: ApiError) => void): () => void {
    errorListeners.add(listener);
    return () => errorListeners.delete(listener);
  }

  function buildUrl(path: string, options: UntypedOptions): string {
    let resolved = path;
    for (const [name, value] of Object.entries(options.params ?? {})) {
      resolved = resolved.replace(
        `{${name}}`,
        encodeURIComponent(String(value)),
      );
    }
    const search = new URLSearchParams();
    for (const [name, value] of Object.entries(options.query ?? {})) {
      if (value === undefined || value === null) continue;
      // The backend reads a list as one comma-separated value: status=PENDING,CONFIRMED
      search.set(name, Array.isArray(value) ? value.join(",") : String(value));
    }
    const queryString = search.toString();
    return `${baseUrl}${resolved}${queryString ? `?${queryString}` : ""}`;
  }

  async function send(
    method: string,
    url: string,
    options: UntypedOptions,
    accessToken: string | null,
  ): Promise<Response> {
    const headers: Record<string, string> = { Accept: "application/json" };
    if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
    if (options.idempotencyKey)
      headers["Idempotency-Key"] = options.idempotencyKey;
    if (options.turnstileToken)
      headers["X-Turnstile-Token"] = options.turnstileToken;
    const isFormData =
      typeof FormData !== "undefined" && options.body instanceof FormData;

    if (options.body !== undefined && !isFormData)
      headers["Content-Type"] = "application/json";

    try {
      return await fetchFn(url, {
        method: method.toUpperCase(),
        headers,
        body:
          options.body === undefined
            ? undefined
            : isFormData
              ? (options.body as BodyInit)
              : JSON.stringify(options.body),
        signal: options.signal,
      });
    } catch (cause) {
      // The page cancelled the call: that is not a failure of the network
      if (cause instanceof DOMException && cause.name === "AbortError")
        throw cause;
      throw new ApiError({
        status: 0,
        code: CLIENT_ERROR_CODES.NETWORK,
        message: "Could not reach the server",
      });
    }
  }

  async function readJson(response: Response): Promise<unknown> {
    if (response.status === 204) return null;
    try {
      const text = await response.text();
      if (!text || !text.trim()) return null;
      return JSON.parse(text);
    } catch {
      throw new ApiError({
        status: response.status,
        code: CLIENT_ERROR_CODES.BAD_RESPONSE,
        message: "The server answered with something that is not JSON",
      });
    }
  }

  function toApiError(response: Response, body: unknown): ApiError {
    const error = (body && typeof body === "object" ? body : {}) as Record<
      string,
      unknown
    >;
    const retryAfter = Number(response.headers.get("Retry-After"));
    return new ApiError({
      status: response.status,
      code:
        typeof error.code === "string" ? error.code : `HTTP_${response.status}`,
      message:
        typeof error.message === "string" ? error.message : response.statusText,
      errors: error.errors,
      traceId: typeof error.traceId === "string" ? error.traceId : undefined,
      retryAfterSeconds:
        Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : undefined,
    });
  }

  /** Trades the refresh token for a new pair. Goes around `request` on purpose: no old token, no renewing loops. */
  async function renewTokens(): Promise<boolean> {
    const refreshToken = session.getRefreshToken();
    if (!refreshToken) return false;
    try {
      const response = await fetchFn(`${baseUrl}/auth/refresh`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refreshToken }),
      });
      if (!response.ok) return false;
      const body = (await response.json()) as ApiSuccess<TokenPair>;
      if (!body?.data?.accessToken || !body.data.refreshToken) return false;
      session.set({
        accessToken: body.data.accessToken,
        refreshToken: body.data.refreshToken,
      });
      return true;
    } catch {
      return false;
    }
  }

  function renewOnce(): Promise<boolean> {
    if (!renewing) {
      renewing = renewTokens()
        .then((renewed) => {
          if (!renewed) {
            session.clear();
            session.notifyExpired();
          }
          return renewed;
        })
        .finally(() => {
          renewing = null;
        });
    }
    return renewing;
  }

  async function perform<T>(
    method: HttpMethod,
    path: string,
    options: UntypedOptions,
  ): Promise<ApiResult<T>> {
    const url = buildUrl(path, options);
    let sentToken = session.getAccessToken();
    let response = await send(method, url, options, sentToken);
    let body = await readJson(response);

    const errorBody = body as { code?: string; message?: string } | null;
    const isExpired =
      response.status === 401 &&
      isTokenExpired(errorBody?.code, errorBody?.message);

    if (isExpired) {
      const firstError = toApiError(response, body);
      if (!(await renewOnce())) {
        endedSession.add(firstError);
        throw firstError;
      }
      // Once only: if the new token is refused too, that is the answer
      sentToken = session.getAccessToken();
      response = await send(method, url, options, sentToken);
      body = await readJson(response);
    }

    if (!response.ok) {
      const error = toApiError(response, body);
      if (
        sentToken &&
        response.status === 401 &&
        DEAD_TOKEN_CODES.has(error.code) &&
        !isTokenExpired(error.code, error.message)
      ) {
        // Only the first call to learn it ends the login; calls that come later already see another token
        if (session.getAccessToken() === sentToken) {
          session.clear();
          session.notifyExpired();
        }
        endedSession.add(error);
      }
      throw error;
    }

    if (response.status === 204 || body === null) {
      return {
        data: null as T,
        replayed: false,
      };
    }

    const success = body as ApiSuccess<T>;
    return {
      data: success.data,
      meta: success.meta as PageMeta | undefined,
      replayed: response.headers.get("Idempotency-Replayed") === "true",
    };
  }

  async function request<T>(
    method: HttpMethod,
    path: string,
    options: UntypedOptions,
  ): Promise<ApiResult<T>> {
    try {
      return await perform<T>(method, path, options);
    } catch (error) {
      // A cancelled call is not an ApiError, so it is never reported
      if (
        error instanceof ApiError &&
        !options.silent &&
        !endedSession.has(error)
      ) {
        report(error);
      }
      throw error;
    }
  }

  function call<M extends HttpMethod>(method: M) {
    return <P extends ApiPath<M>, T = UnwrapApiData<ResponseData<P, M>>>(
      path: P,
      ...args: CallArgs<P, M>
    ): Promise<ApiResult<T>> =>
      request(method, path, (args[0] ?? {}) as UntypedOptions);
  }

  async function openSseStream(
    method: "GET" | "POST",
    path: string,
    options: StreamCallOptions,
  ): Promise<void> {
    const url = buildUrl(path, { query: options.query });
    let sentToken = session.getAccessToken();

    const executeFetch = async (token: string | null): Promise<Response> => {
      const headers: Record<string, string> = {
        Accept: "text/event-stream",
        ...options.headers,
      };
      if (token) headers.Authorization = `Bearer ${token}`;
      if (options.body !== undefined) {
        headers["Content-Type"] = "application/json";
      }

      try {
        return await fetchFn(url, {
          method,
          headers,
          body:
            options.body === undefined
              ? undefined
              : JSON.stringify(options.body),
          signal: options.signal,
        });
      } catch (cause) {
        if (cause instanceof DOMException && cause.name === "AbortError") {
          throw cause;
        }
        throw new ApiError({
          status: 0,
          code: CLIENT_ERROR_CODES.NETWORK,
          message: "Could not reach the server",
        });
      }
    };

    try {
      let response = await executeFetch(sentToken);
      if (response.status === 401) {
        const body = await readJson(response.clone()).catch(() => null);
        const errorBody = body as { code?: string; message?: string } | null;
        if (isTokenExpired(errorBody?.code, errorBody?.message)) {
          const firstError = toApiError(response, body);
          if (!(await renewOnce())) {
            endedSession.add(firstError);
            throw firstError;
          }
          sentToken = session.getAccessToken();
          response = await executeFetch(sentToken);
        } else {
          const error = toApiError(response, body);
          if (sentToken && DEAD_TOKEN_CODES.has(error.code)) {
            if (session.getAccessToken() === sentToken) {
              session.clear();
              session.notifyExpired();
            }
            endedSession.add(error);
          }
          throw error;
        }
      }

      if (!response.ok) {
        const body = await readJson(response);
        throw toApiError(response, body);
      }

      options.onResponseHeaders?.(response.headers);
      if (!response.body) return;

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const frames = buffer.split(/\r?\n\r?\n/);
        buffer = frames.pop() ?? "";

        for (const frame of frames) {
          for (const line of frame.split(/\r?\n/)) {
            if (!line.startsWith("data:")) continue;
            const payload = line.slice(5).trim();
            if (!payload || payload === "[DONE]") continue;
            try {
              options.onEvent(JSON.parse(payload));
            } catch {
              // Ignore malformed JSON frames cleanly
            }
          }
        }
      }
    } catch (error) {
      if (
        error instanceof ApiError &&
        !options.silent &&
        !endedSession.has(error)
      ) {
        report(error);
      }
      throw error;
    }
  }

  return {
    get: call("get"),
    post: call("post"),
    put: call("put"),
    patch: call("patch"),
    delete: call("delete"),
    postStream: (path: string, options: StreamCallOptions) =>
      openSseStream("POST", path, options),
    stream: (path: string, options: StreamCallOptions) =>
      openSseStream("GET", path, options),
    /** Renews the current access token using the shared single-flight refresh flow. */
    refreshSession: renewOnce,
    /** Every failed call of every app comes here (one listener, usually the shell's toast). Returns a function that stops listening. */
    onError,
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
