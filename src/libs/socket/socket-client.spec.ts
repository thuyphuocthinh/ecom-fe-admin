import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Socket } from "socket.io-client";
import { SOCKET_EVENT } from "@/constants/socket";
import { createSocketClient } from "./socket-client";

function createFakeSocket() {
  const socketHandlers = new Map<string, Set<(...args: unknown[]) => void>>();
  const ioHandlers = new Map<string, Set<(...args: unknown[]) => void>>();

  const fake = {
    id: "admin-sock-1",
    connected: false,
    active: false,
    connect: vi.fn(function (this: typeof fake) {
      this.active = true;
      return this;
    }),
    disconnect: vi.fn(function (this: typeof fake) {
      this.connected = false;
      this.active = false;
      return this;
    }),
    emit: vi.fn(),
    on: vi.fn((event: string, fn: (...args: unknown[]) => void) => {
      if (!socketHandlers.has(event)) socketHandlers.set(event, new Set());
      socketHandlers.get(event)!.add(fn);
      return fake;
    }),
    io: {
      on: vi.fn((event: string, fn: (...args: unknown[]) => void) => {
        if (!ioHandlers.has(event)) ioHandlers.set(event, new Set());
        ioHandlers.get(event)!.add(fn);
      }),
    },
    trigger(event: string, ...args: unknown[]) {
      if (event === SOCKET_EVENT.CONNECT) {
        fake.connected = true;
        fake.active = true;
      }
      if (event === SOCKET_EVENT.DISCONNECT) {
        fake.connected = false;
      }
      for (const fn of socketHandlers.get(event) ?? []) {
        fn(...args);
      }
    },
    triggerIo(event: string, ...args: unknown[]) {
      for (const fn of ioHandlers.get(event) ?? []) {
        fn(...args);
      }
    },
  };

  return fake;
}

describe("createSocketClient (Admin)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("keeps a single connection across StrictMode remount and disconnects immediately on logout", () => {
    const fake = createFakeSocket();
    const createSocket = vi.fn(() => fake as unknown as Socket);
    const client = createSocketClient({ createSocket });

    client.connect();
    client.disconnect(false);
    client.connect();
    vi.advanceTimersByTime(200);

    expect(createSocket).toHaveBeenCalledTimes(1);
    expect(fake.disconnect).not.toHaveBeenCalled();

    client.disconnect(true);
    expect(fake.disconnect).toHaveBeenCalledTimes(1);
    expect(client.getSnapshot().status).toBe("idle");
  });

  it("caps auth refresh retries on repeated server kicks and respects force_logout", async () => {
    const fake = createFakeSocket();
    const refreshSession = vi.fn().mockResolvedValue(true);
    const notifyExpired = vi.fn();

    const client = createSocketClient({
      createSocket: () => fake as unknown as Socket,
      getRefreshToken: () => "rt_admin",
      refreshSession,
      notifyExpired,
    });

    client.connect();
    for (let i = 0; i < 5; i += 1) {
      fake.trigger(SOCKET_EVENT.DISCONNECT, "io server disconnect");
      await Promise.resolve();
    }
    expect(refreshSession).toHaveBeenCalledTimes(3);

    fake.trigger(SOCKET_EVENT.FORCE_LOGOUT);
    expect(notifyExpired).toHaveBeenCalledTimes(1);
    expect(client.getSnapshot().status).toBe("idle");
  });
});
