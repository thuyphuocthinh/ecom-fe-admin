import { describe, expect, it } from "vitest";
import { resolveAdminNotificationRoute } from "./resolveAdminNotificationRoute";

describe("resolveAdminNotificationRoute (Admin)", () => {
  it("resolves ORDER, SUPPORT_TICKET, and VOUCHER deep-links", () => {
    expect(
      resolveAdminNotificationRoute({
        targetType: "ORDER",
        targetId: "ord 1001",
        payload: {},
      }),
    ).toBe("/orders?orderId=ord%201001");

    expect(
      resolveAdminNotificationRoute({
        targetType: "SUPPORT_TICKET",
        targetId: "tkt_42",
        payload: {},
      }),
    ).toBe("/support?ticketId=tkt_42");

    expect(
      resolveAdminNotificationRoute({
        targetType: "VOUCHER",
        targetId: "vouch-1",
        payload: { voucherCode: "SALE50" },
      }),
    ).toBe("/vouchers?voucherId=vouch-1&q=SALE50");
  });

  it("falls back to clean base paths on blank targetId or root on unknown targetType", () => {
    expect(
      resolveAdminNotificationRoute({
        targetType: "ORDER",
        targetId: "   ",
        payload: {},
      }),
    ).toBe("/orders");

    expect(
      resolveAdminNotificationRoute({
        targetType: "SUPPORT_TICKET",
        targetId: "",
        payload: {},
      }),
    ).toBe("/support");

    expect(
      resolveAdminNotificationRoute({
        targetType: "VOUCHER",
        targetId: "",
        payload: {},
      }),
    ).toBe("/vouchers");

    expect(
      resolveAdminNotificationRoute({
        targetType: "UNKNOWN_TARGET",
        targetId: "123",
        payload: {},
      }),
    ).toBe("/");
  });
});
