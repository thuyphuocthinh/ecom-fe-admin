import { describe, it, expect } from "vitest";
import { attributesToRecord, describeAttributes } from "./attributes";

describe("attributesToRecord", () => {
  it("turns the form rows into { name: value }", () => {
    expect(
      attributesToRecord([
        { name: "Màu sắc", value: "Đỏ" },
        { name: "Kích cỡ", value: "M" },
      ]),
    ).toEqual({ "Màu sắc": "Đỏ", "Kích cỡ": "M" });
  });

  it("trims the text and drops rows left empty", () => {
    expect(
      attributesToRecord([
        { name: "  Màu sắc ", value: " Đỏ " },
        { name: "", value: "" },
        { name: "Chất liệu", value: "  " },
      ]),
    ).toEqual({ "Màu sắc": "Đỏ" });
  });

  it("is an empty object when there are no rows", () => {
    expect(attributesToRecord(undefined)).toEqual({});
    expect(attributesToRecord([])).toEqual({});
  });
});

describe("describeAttributes", () => {
  it("puts the attributes on one line", () => {
    expect(describeAttributes({ "Màu sắc": "Đỏ", "Kích cỡ": "M" })).toBe(
      "Màu sắc: Đỏ · Kích cỡ: M",
    );
  });

  it("is empty for a SKU without attributes", () => {
    expect(describeAttributes({})).toBe("");
  });
});
