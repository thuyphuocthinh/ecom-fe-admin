import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, waitFor } from "@testing-library/react";
import { TurnstileWidget } from "./TurnstileWidget";

describe("TurnstileWidget", () => {
  const renderMock = vi.fn();
  const resetMock = vi.fn();
  const removeMock = vi.fn();

  beforeEach(() => {
    renderMock.mockReset().mockReturnValue("admin-widget-id");
    resetMock.mockReset();
    removeMock.mockReset();
    window.turnstile = {
      render: renderMock,
      reset: resetMock,
      remove: removeMock,
    };
  });

  afterEach(() => {
    delete window.turnstile;
  });

  it("renders nothing when siteKey is empty", () => {
    const { container } = render(
      <TurnstileWidget siteKey="" onVerify={vi.fn()} />
    );
    expect(container).toBeEmptyDOMElement();
    expect(renderMock).not.toHaveBeenCalled();
  });

  it("renders widget with theme/action, forwards callbacks, resets on resetKey change, and removes on unmount", async () => {
    let callbacks: {
      callback?: (token: string) => void;
      "expired-callback"?: () => void;
    } = {};

    renderMock.mockImplementationOnce((_el, opts) => {
      callbacks = opts;
      return "admin-widget-id";
    });

    const onVerify = vi.fn();
    const onExpire = vi.fn();

    const { rerender, unmount } = render(
      <TurnstileWidget
        siteKey="1x00000000000000000000AA"
        action="admin_login"
        theme="dark"
        resetKey={0}
        onVerify={onVerify}
        onExpire={onExpire}
      />
    );

    await waitFor(() => {
      expect(renderMock).toHaveBeenCalledWith(
        expect.any(HTMLElement),
        expect.objectContaining({
          sitekey: "1x00000000000000000000AA",
          action: "admin_login",
          theme: "dark",
          size: "flexible",
        })
      );
    });

    callbacks.callback?.("token-1");
    expect(onVerify).toHaveBeenCalledWith("token-1");

    callbacks["expired-callback"]?.();
    expect(onExpire).toHaveBeenCalledTimes(1);

    rerender(
      <TurnstileWidget
        siteKey="1x00000000000000000000AA"
        action="admin_login"
        theme="dark"
        resetKey={1}
        onVerify={onVerify}
        onExpire={onExpire}
      />
    );

    await waitFor(() => {
      expect(resetMock).toHaveBeenCalledWith("admin-widget-id");
    });

    unmount();
    expect(removeMock).toHaveBeenCalledWith("admin-widget-id");
  });
});
