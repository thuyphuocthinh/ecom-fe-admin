import { describe, expect, it } from "vitest";
import { formatAdminNotificationCopy } from "./formatAdminNotificationCopy";

describe("formatAdminNotificationCopy (Admin)", () => {
  it("formats ORDER_CREATED with total and paymentMethod", () => {
    const result = formatAdminNotificationCopy({
      type: "ORDER_CREATED",
      targetId: "12345678-aaaa-bbbb-cccc-000000000001",
      title: "Fallback title",
      body: "Fallback body",
      payload: { total: 450000, paymentMethod: "COD" },
    });

    expect(result.title).toBe("Đơn hàng mới cần xử lý");
    expect(result.body).toContain("#12345678");
    expect(result.body).toContain("COD");
    expect(result.body).toContain("450");
  });

  it("formats ORDER_CANCELLED, PAYMENT_SUCCEEDED, and PAYMENT_REFUNDED", () => {
    expect(
      formatAdminNotificationCopy({
        type: "ORDER_CANCELLED",
        targetId: "abcd-ef01",
        title: "",
        body: "",
        payload: {},
      }),
    ).toEqual({
      title: "Đơn hàng vừa bị hủy",
      body: "Đơn #ABCDEF01 đã chuyển sang trạng thái Đã hủy.",
    });

    const paid = formatAdminNotificationCopy({
      type: "PAYMENT_SUCCEEDED",
      targetId: "ord-9999",
      title: "",
      body: "",
      payload: { amount: 250000 },
    });
    expect(paid.title).toBe("Đơn hàng đã thanh toán");
    expect(paid.body).toContain("#ORD9999");

    const refunded = formatAdminNotificationCopy({
      type: "PAYMENT_REFUNDED",
      targetId: "ord-8888",
      title: "",
      body: "",
      payload: { amount: 120000 },
    });
    expect(refunded.title).toBe("Đã hoàn tiền đơn hàng");
    expect(refunded.body).toContain("#ORD8888");
  });

  it("formats support ticket notifications with sender and preview", () => {
    expect(
      formatAdminNotificationCopy({
        type: "SUPPORT_TICKET_CREATED",
        targetId: "tkt-1",
        title: "",
        body: "Fallback body",
        payload: { ticketCode: "TK-101", subject: "Đơn giao chậm" },
      }),
    ).toEqual({
      title: "Phiếu hỗ trợ mới #TK-101",
      body: "Đơn giao chậm",
    });

    expect(
      formatAdminNotificationCopy({
        type: "SUPPORT_CUSTOMER_REPLIED",
        targetId: "tkt-1",
        title: "",
        body: "Fallback body",
        payload: {
          ticketCode: "TK-101",
          senderName: "Lan Anh",
          preview: "Nhờ shop kiểm tra giúp",
        },
      }),
    ).toEqual({
      title: "Khách phản hồi #TK-101",
      body: 'Lan Anh: "Nhờ shop kiểm tra giúp"',
    });

    expect(
      formatAdminNotificationCopy({
        type: "SUPPORT_TICKET_ASSIGNED",
        targetId: "tkt-1",
        title: "",
        body: "Fallback body",
        payload: { ticketCode: "TK-101", subject: "Yêu cầu đổi size" },
      }),
    ).toEqual({
      title: "Bạn được phân công phiếu #TK-101",
      body: "Yêu cầu đổi size",
    });
  });

  it("falls back to original title/body for unknown types or missing support ticketCode", () => {
    expect(
      formatAdminNotificationCopy({
        type: "SUPPORT_TICKET_CREATED",
        targetId: "tkt-2",
        title: "Server title",
        body: "Server body",
        payload: {},
      }),
    ).toEqual({ title: "Server title", body: "Server body" });

    expect(
      formatAdminNotificationCopy({
        type: "SYSTEM_UNKNOWN",
        targetId: "any",
        title: "Thông báo hệ thống",
        body: "Nội dung gốc",
        payload: {},
      }),
    ).toEqual({ title: "Thông báo hệ thống", body: "Nội dung gốc" });
  });
});
