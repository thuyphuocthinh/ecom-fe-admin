import { describe, it, expect } from "vitest";
import { MESSAGES, userMessageFor } from "./error-messages";

describe("userMessageFor (admin)", () => {
  it("has its own sentence for every code the admin screens can meet", () => {
    const codes = [
      // catalog: products, SKUs, categories
      ...Array.from({ length: 16 }, (_, i) => `CAT-${String(i).padStart(3, "0")}`),
      // product images
      "STO-001",
      "STO-002",
      "STO-003",
      // vouchers, stock, accounts
      "VOU-006",
      "VOU-007",
      "VOU-008",
      "VOU-009",
      "VOU-010",
      "INV-007",
      "INV-010",
      "INV-011",
      "AUTH-021",
      "AUTH-022",
      "AUTH-023",
      "AUTH-029",
      "AUTH-030",
      "AUTH-031",
      ...Array.from({ length: 8 }, (_, i) => `AI-${String(i + 1).padStart(3, "0")}`),
    ];

    const missing = codes.filter((code) => !MESSAGES[code]);

    expect(missing).toEqual([]);
  });

  it("explains in Vietnamese why a category cannot be deleted", () => {
    expect(userMessageFor({ status: 409, code: "CAT-011" })).toContain("đang có sản phẩm");
  });

  it("explains that a second SKU needs attributes of its own", () => {
    expect(userMessageFor({ status: 409, code: "CAT-002" })).toContain("thuộc tính");
  });

  it("adds the backend's sentence for a voucher that breaks a rule, so the admin sees which one", () => {
    const message = userMessageFor({
      status: 400,
      code: "VOU-010",
      message: "A percentage must be a whole number from 1 to 100",
    });

    expect(message).toContain("Thiết lập voucher chưa hợp lệ.");
    expect(message).toContain("A percentage must be a whole number from 1 to 100");
  });

  it("adds the numbers when the stock asked for is below what is held", () => {
    const message = userMessageFor({
      status: 400,
      code: "INV-011",
      message: "Total stock (5) cannot be less than currently reserved quantity (8)",
    });

    expect(message).toContain("(Total stock (5) cannot be less than currently reserved quantity (8))");
  });

  it("lists the fields a validation error names, at most three", () => {
    const message = userMessageFor({
      status: 400,
      code: "VAL-001",
      errors: ["limit must not be greater than 50", "page must be an integer number", "q is too long", "extra"],
    });

    expect(message).toContain("limit must not be greater than 50");
    expect(message).toContain("q is too long");
    expect(message).not.toContain("extra");
  });

  it("keeps a validation error readable when it names no field", () => {
    expect(userMessageFor({ status: 400, code: "VAL-001" })).toBe(MESSAGES["VAL-001"]);
  });

  it("does not leak the backend's English sentence for the other codes", () => {
    const message = userMessageFor({
      status: 409,
      code: "CAT-011",
      message: "Cannot delete category containing products",
    });

    expect(message).not.toContain("Cannot delete");
  });

  it("falls back to the sentence of the HTTP status for a code it does not know", () => {
    expect(userMessageFor({ status: 404, code: "XYZ-999" })).toBe(
      "Không tìm thấy nội dung bạn cần.",
    );
  });

  it("adds a reference for a server fault, so the admin can quote it to whoever runs the system", () => {
    expect(userMessageFor({ status: 500, code: "SYS-001", traceId: "abc-123" })).toContain(
      "Mã tham chiếu: abc-123",
    );
  });
});
