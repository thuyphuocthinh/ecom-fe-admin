import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { VoucherDialog } from "./VoucherDialog";
import { dayToIso } from "../utils/dates";
import type { Voucher } from "../types/voucher.types";

const VOUCHER: Voucher = {
  id: "vouch-1",
  code: "SUMMER2026",
  name: "Chào hè 2026",
  discountType: "PERCENTAGE",
  discountValue: 15,
  // no cap: the backend leaves maxDiscountAmount out
  minOrderValue: 200000,
  usageLimit: 100,
  usagePerUser: 1,
  usedCount: 3,
  startDate: dayToIso("2026-06-01", "start"),
  endDate: dayToIso("2026-06-30", "end"),
  status: "ACTIVE",
  createdAt: "2026-05-25T10:00:00.000Z",
};

function open(voucher: Voucher | null, onSubmit = vi.fn()) {
  render(
    <VoucherDialog isOpen onClose={vi.fn()} voucher={voucher} onSubmit={onSubmit} />,
  );
  return onSubmit;
}

describe("VoucherDialog", () => {
  it("offers only what the backend can make: a percentage or a fixed amount", () => {
    open(null);

    const options = Array.from(
      screen.getByLabelText("Hình thức giảm giá").querySelectorAll("option"),
    ).map((o) => o.getAttribute("value"));

    expect(options).toEqual(["PERCENTAGE", "FIXED_AMOUNT"]);
    expect(screen.queryByLabelText(/Mô tả chiến dịch/)).toBeNull();
  });

  it("saves a voucher that has no cap without turning the missing cap into 0 (the backend refuses 0)", async () => {
    const user = userEvent.setup();
    const onSubmit = open(VOUCHER);

    await user.click(screen.getByRole("button", { name: "Lưu thay đổi" }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    const saved = onSubmit.mock.calls[0][0];
    expect(saved.maxDiscountAmount).toBeUndefined();
    expect(saved).toMatchObject({
      discountType: "PERCENTAGE",
      discountValue: 15,
      startDate: "2026-06-01",
      endDate: "2026-06-30",
    });
  });

  it("shows the rule beside the field when one customer is allowed more uses than the whole issue", async () => {
    const user = userEvent.setup();
    const onSubmit = open({ ...VOUCHER, usageLimit: 5, usagePerUser: 9 });

    await user.click(screen.getByRole("button", { name: "Lưu thay đổi" }));

    expect(
      await screen.findByText("Lượt dùng mỗi khách không được lớn hơn tổng lượt phát hành."),
    ).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("shows notifyCustomers checkbox only in create mode and forwards checked state", async () => {
    const user = userEvent.setup();
    const onSubmitCreate = open(null);

    const codeInput = screen.getByLabelText(/Mã voucher/i);
    await user.clear(codeInput);
    await user.type(codeInput, "FLASH20");
    await user.type(screen.getByLabelText(/Tên chiến dịch/i), "Flash Sale Cuối Tuần");
    const discountInput = screen.getByLabelText(/^Mức giảm\s*\*/i);
    await user.clear(discountInput);
    await user.type(discountInput, "20");

    const notifyCheckbox = screen.getByRole("checkbox", {
      name: /Gửi thông báo ngay tới toàn bộ khách hàng/i,
    });
    expect(notifyCheckbox).not.toBeChecked();
    await user.click(notifyCheckbox);
    expect(notifyCheckbox).toBeChecked();

    await user.click(screen.getByRole("button", { name: "Tạo voucher" }));
    await waitFor(() => expect(onSubmitCreate).toHaveBeenCalledTimes(1));
    expect(onSubmitCreate.mock.calls[0][0]).toMatchObject({
      code: "FLASH20",
      notifyCustomers: true,
    });
  });

  it("hides notifyCustomers checkbox in edit mode", () => {
    open(VOUCHER);
    expect(
      screen.queryByRole("checkbox", {
        name: /Gửi thông báo ngay tới toàn bộ khách hàng/i,
      }),
    ).toBeNull();
  });
});
