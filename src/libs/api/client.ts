import { ApiError, CLIENT_ERROR_CODES } from "./errors";
import { session as defaultSession, type Session } from "./session";

export interface RequestOptions {
  params?: Record<string, string | number>;
  query?: Record<string, unknown>;
  headers?: Record<string, string>;
  idempotencyKey?: string;
  signal?: AbortSignal;
  silent?: boolean;
}

export interface ApiClientConfig {
  baseUrl?: string;
  session?: Session;
  fetch?: typeof fetch;
}

export function createApiClient(config: ApiClientConfig = {}) {
  const baseUrl = (config.baseUrl ?? "/admin/v1").replace(/\/+$/, "");
  const session = config.session ?? defaultSession;
  const fetchFn = config.fetch ?? ((...args) => globalThis.fetch(...args));

  let renewing: Promise<boolean> | null = null;

  async function renewToken(): Promise<boolean> {
    const refreshToken = session.getRefreshToken();
    if (!refreshToken) {
      session.clear();
      session.notifyExpired();
      return false;
    }

    try {
      const response = await fetchFn(`${baseUrl}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });

      if (!response.ok) {
        session.clear();
        session.notifyExpired();
        return false;
      }

      const body = await response.json();
      const tokens = body.data ?? body;
      if (tokens.accessToken && tokens.refreshToken) {
        session.set(tokens);
        return true;
      }

      session.clear();
      session.notifyExpired();
      return false;
    } catch {
      return false;
    }
  }

  async function request<T>(
    method: string,
    path: string,
    body?: unknown,
    options: RequestOptions = {}
  ): Promise<T> {
    let resolvedPath = path;
    if (options.params) {
      for (const [key, val] of Object.entries(options.params)) {
        resolvedPath = resolvedPath.replace(`:${key}`, encodeURIComponent(String(val)));
      }
    }

    let url = resolvedPath.startsWith("http")
      ? resolvedPath
      : `${baseUrl}${resolvedPath.startsWith("/") ? "" : "/"}${resolvedPath}`;

    if (options.query) {
      const search = new URLSearchParams();
      for (const [key, val] of Object.entries(options.query)) {
        if (val !== undefined && val !== null) {
          search.append(key, String(val));
        }
      }
      const qs = search.toString();
      if (qs) url += (url.includes("?") ? "&" : "?") + qs;
    }

    const headers: Record<string, string> = {
      Accept: "application/json",
      ...options.headers,
    };

    const token = session.getAccessToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    if (options.idempotencyKey) {
      headers["X-Idempotency-Key"] = options.idempotencyKey;
    }

    let payload: BodyInit | undefined;
    if (body !== undefined) {
      if (body instanceof FormData) {
        payload = body;
      } else {
        headers["Content-Type"] = "application/json";
        payload = JSON.stringify(body);
      }
    }

    let response: Response;
    try {
      response = await fetchFn(url, {
        method,
        headers,
        body: payload,
        signal: options.signal,
      });
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") {
        throw err;
      }
      throw new ApiError({
        status: 0,
        code: CLIENT_ERROR_CODES.NETWORK,
        message: err instanceof Error ? err.message : "Network error",
      });
    }

    // Handle 401 token refresh
    if (response.status === 401 && !path.includes("/auth/")) {
      if (!renewing) {
        renewing = renewToken().finally(() => {
          renewing = null;
        });
      }
      const renewed = await renewing;
      if (renewed) {
        // Retry once with new token
        return request<T>(method, path, body, options);
      }
    }

    if (!response.ok) {
      let errorBody: any = null;
      try {
        errorBody = await response.json();
      } catch {
        // Not a JSON response
      }

      throw new ApiError({
        status: response.status,
        code: errorBody?.code ?? `HTTP_${response.status}`,
        message: errorBody?.message ?? response.statusText,
        errors: errorBody?.errors,
        traceId: errorBody?.traceId,
      });
    }

    if (response.status === 204) {
      return undefined as T;
    }

    try {
      const data = await response.json();
      return (data.data !== undefined ? data.data : data) as T;
    } catch {
      throw new ApiError({
        status: response.status,
        code: CLIENT_ERROR_CODES.BAD_RESPONSE,
        message: "Không thể phân tích dữ liệu trả về từ máy chủ",
      });
    }
  }

  return {
    get: <T>(path: string, options?: RequestOptions) => request<T>("GET", path, undefined, options),
    post: <T>(path: string, body?: unknown, options?: RequestOptions) => request<T>("POST", path, body, options),
    put: <T>(path: string, body?: unknown, options?: RequestOptions) => request<T>("PUT", path, body, options),
    patch: <T>(path: string, body?: unknown, options?: RequestOptions) => request<T>("PATCH", path, body, options),
    delete: <T>(path: string, options?: RequestOptions) => request<T>("DELETE", path, undefined, options),
    session,
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
export const api = createApiClient();
