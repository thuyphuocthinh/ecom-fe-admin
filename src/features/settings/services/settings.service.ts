import { session } from "@/libs/api";
import type { ApiConnectionConfig } from "../types/settings.types";

export const STORAGE_KEY_API_CONFIG = "ecom_admin_api_config";

export const DEFAULT_API_CONFIG: ApiConnectionConfig = {
  useMock: false,
  baseUrl: "http://localhost:4000",
  token: "",
};

export const settingsService = {
  getConnectionConfig(): ApiConnectionConfig {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_API_CONFIG);
      if (!raw) return { ...DEFAULT_API_CONFIG };
      const parsed = JSON.parse(raw) as Partial<ApiConnectionConfig>;
      return {
        useMock: typeof parsed.useMock === "boolean" ? parsed.useMock : DEFAULT_API_CONFIG.useMock,
        baseUrl: typeof parsed.baseUrl === "string" ? parsed.baseUrl : DEFAULT_API_CONFIG.baseUrl,
        token: typeof parsed.token === "string" ? parsed.token : DEFAULT_API_CONFIG.token,
      };
    } catch {
      return { ...DEFAULT_API_CONFIG };
    }
  },

  saveConnectionConfig(config: ApiConnectionConfig): void {
    try {
      localStorage.setItem(STORAGE_KEY_API_CONFIG, JSON.stringify(config));
    } catch {
      // Storage blocked fallback
    }

    // Sync token to API Session
    if (config.token.trim()) {
      session.set({
        accessToken: config.token.trim(),
        refreshToken: "",
      });
    } else {
      session.clear();
    }
  },

  async testConnection(baseUrl: string): Promise<boolean> {
    const trimmed = baseUrl.trim().replace(/\/+$/, "");
    if (!trimmed) {
      throw new Error("Nhập địa chỉ máy chủ trước khi kiểm tra.");
    }

    try {
      const healthUrl = `${trimmed}/health`;
      const res = await fetch(healthUrl, {
        method: "GET",
        headers: { Accept: "application/json" },
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      throw new Error(
        `Không kết nối được tới ${trimmed}. Kiểm tra backend đã chạy và cho phép CORS chưa (${message}).`
      );
    }
  },
};
