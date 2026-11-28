import { describe, expect, it, vi } from "vitest";
import { ApiError } from "./errors";
import { createApiClient } from "./client";
import { createSession } from "./session";

function createSseResponse(
  chunks: string[],
  init: { status?: number; headers?: Record<string, string> } = {},
): Response {
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(encoder.encode(chunk));
      }
      controller.close();
    },
  });

  return new Response(stream, {
    status: init.status ?? 200,
    headers: {
      "Content-Type": "text/event-stream",
      ...init.headers,
    },
  });
}

describe("ApiClient SSE streaming (admin)", () => {
  it("streams SSE events, forwards response headers, and injects Bearer token", async () => {
    const sess = createSession();
    sess.set({ accessToken: "adm-access-1", refreshToken: "adm-refresh-1" });

    const fetchMock = vi.fn().mockResolvedValueOnce(
      createSseResponse(
        [
          'data: {"type":"start","messageId":"m-1"}\n\n',
          'data: {"type":"text-delta","delta":"Xin chào"}\n\n',
          "data: [DONE]\n\n",
        ],
        { headers: { "x-playground-session": "sess-99" } },
      ),
    );

    const api = createApiClient({ fetch: fetchMock, session: sess });
    const events: unknown[] = [];
    let receivedSid: string | null = null;

    await api.postStream("/admin/ai/orders/chat", {
      body: { prompt: "Đơn chờ giao?" },
      onEvent: (ev) => events.push(ev),
      onResponseHeaders: (headers) => {
        receivedSid = headers.get("x-playground-session");
      },
    });

    expect(receivedSid).toBe("sess-99");
    expect(events).toEqual([
      { type: "start", messageId: "m-1" },
      { type: "text-delta", delta: "Xin chào" },
    ]);

    const [, reqInit] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect((reqInit.headers as Record<string, string>).Authorization).toBe(
      "Bearer adm-access-1",
    );
  });

  it("refreshes expired JWT once on 401 AUTH-002 and replays stream request", async () => {
    const sess = createSession();
    sess.set({ accessToken: "expired-jwt", refreshToken: "valid-refresh" });

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ code: "AUTH-002", message: "Token expired" }),
          { status: 401, headers: { "Content-Type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            data: { accessToken: "fresh-jwt", refreshToken: "fresh-refresh" },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(
        createSseResponse(['data: {"type":"text-delta","delta":"OK"}\n\n']),
      );

    const api = createApiClient({ fetch: fetchMock, session: sess });
    const events: unknown[] = [];

    await api.stream("/ai/stream", {
      query: { sessionId: "s-1", messageId: "m-1" },
      onEvent: (ev) => events.push(ev),
    });

    expect(events).toEqual([{ type: "text-delta", delta: "OK" }]);
    expect(sess.getAccessToken()).toBe("fresh-jwt");
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("clears session when receiving dead token 401 AUTH-003", async () => {
    const sess = createSession();
    sess.set({ accessToken: "dead-jwt", refreshToken: "r-1" });
    const expiredSpy = vi.fn();
    sess.onExpired(expiredSpy);

    const fetchMock = vi.fn().mockResolvedValueOnce(
      new Response(JSON.stringify({ code: "AUTH-003", message: "Revoked" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      }),
    );

    const api = createApiClient({ fetch: fetchMock, session: sess });

    await expect(
      api.postStream("/admin/ai/orders/chat", {
        body: { prompt: "test" },
        onEvent: vi.fn(),
        silent: true,
      }),
    ).rejects.toBeInstanceOf(ApiError);

    expect(sess.getAccessToken()).toBeNull();
    expect(expiredSpy).toHaveBeenCalledTimes(1);
  });
});
