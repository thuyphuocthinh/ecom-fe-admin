import { describe, it, expect } from "vitest";
import { formatBytes } from "./format";

describe("format utils", () => {
  describe("formatBytes", () => {
    it("returns '-' for null, undefined, empty string, or non-positive numbers", () => {
      expect(formatBytes(null)).toBe("-");
      expect(formatBytes(undefined)).toBe("-");
      expect(formatBytes("")).toBe("-");
      expect(formatBytes(0)).toBe("-");
      expect(formatBytes(-100)).toBe("-");
    });

    it("formats bytes and kilobytes cleanly", () => {
      expect(formatBytes(512)).toBe("512 B");
      expect(formatBytes(1024)).toBe("1.0 KB");
    });

    // TODO: Practice adding cases for MB / GB / numeric strings (e.g. "2048")
  });

  // TODO: Practice writing unit tests for the remaining helpers in ./format:
  it.todo("formatCurrency formats VND amounts");
  it.todo("formatDate formats ISO dates to DD/MM/YYYY and handles invalid input");
  it.todo("formatNumber formats numbers with vi-VN separators");
  it.todo("formatDateTime formats HH:mm DD/MM/YYYY with and without seconds");
});
