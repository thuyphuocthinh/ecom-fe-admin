import { describe, it, expect, beforeEach } from "vitest";
import { forgetLegacyConnectionSettings } from "./legacy-connection-settings";

describe("forgetLegacyConnectionSettings", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("removes the server address and token an older settings page stored", () => {
    localStorage.setItem(
      "ecom_admin_api_config",
      JSON.stringify({ baseUrl: "http://localhost:4000", token: "secret-jwt" }),
    );

    forgetLegacyConnectionSettings();

    expect(localStorage.getItem("ecom_admin_api_config")).toBeNull();
  });

  it("leaves the other settings (theme, density, sidebar) alone", () => {
    localStorage.setItem("ecom_admin_theme", "dark");

    forgetLegacyConnectionSettings();

    expect(localStorage.getItem("ecom_admin_theme")).toBe("dark");
  });

  it("does nothing when storage is blocked", () => {
    const original = Storage.prototype.removeItem;
    Storage.prototype.removeItem = () => {
      throw new Error("blocked");
    };
    try {
      expect(() => forgetLegacyConnectionSettings()).not.toThrow();
    } finally {
      Storage.prototype.removeItem = original;
    }
  });
});
