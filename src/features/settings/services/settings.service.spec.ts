import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { session } from "@/libs/api";
import {
  settingsService,
  STORAGE_KEY_API_CONFIG,
  DEFAULT_API_CONFIG,
} from "./settings.service";

describe("settingsService", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it("returns default config when storage is empty", () => {
    const config = settingsService.getConnectionConfig();
    expect(config).toEqual(DEFAULT_API_CONFIG);
  });

  it("saves config to localStorage and updates session token", () => {
    const sessionSetSpy = vi.spyOn(session, "set");
    const testConfig = {
      useMock: false,
      baseUrl: "https://api.ecom.test",
      token: "mock-jwt-token-123",
    };

    settingsService.saveConnectionConfig(testConfig);

    const stored = JSON.parse(
      localStorage.getItem(STORAGE_KEY_API_CONFIG) || "{}"
    );
    expect(stored).toEqual(testConfig);
    expect(sessionSetSpy).toHaveBeenCalledWith({
      accessToken: "mock-jwt-token-123",
      refreshToken: "",
    });
  });

  it("clears session token if token is empty", () => {
    const sessionClearSpy = vi.spyOn(session, "clear");

    settingsService.saveConnectionConfig({
      useMock: true,
      baseUrl: "http://localhost:3000",
      token: "",
    });

    expect(sessionClearSpy).toHaveBeenCalled();
  });

  it("testConnection throws error if baseUrl is empty", async () => {
    await expect(settingsService.testConnection("")).rejects.toThrow(
      "Nhập địa chỉ máy chủ trước khi kiểm tra."
    );
  });

  it("testConnection resolves true when backend responds with 200 OK", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
    } as Response);

    const result = await settingsService.testConnection("http://localhost:3000");
    expect(result).toBe(true);
    expect(global.fetch).toHaveBeenCalledWith(
      "http://localhost:3000/health",
      expect.objectContaining({ method: "GET" })
    );
  });

  it("testConnection throws when backend responds with error", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
    } as Response);

    await expect(
      settingsService.testConnection("http://localhost:3000")
    ).rejects.toThrow("Không kết nối được tới");
  });
});
