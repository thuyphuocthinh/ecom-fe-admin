export type SettingsTab = "connection" | "display";

export interface ApiConnectionConfig {
  useMock: boolean;
  baseUrl: string;
  token: string;
}
