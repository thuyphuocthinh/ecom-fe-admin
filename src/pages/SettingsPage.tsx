import { useSearchParams } from "react-router";
import {
  ConnectionSettingsCard,
  DisplaySettingsCard,
  type SettingsTab,
} from "@/features/settings";

const SETTINGS_TABS: { key: SettingsTab; label: string }[] = [
  { key: "connection", label: "Kết nối máy chủ" },
  { key: "display", label: "Hiển thị" },
];

export function SettingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = (searchParams.get("tab") || "connection") as SettingsTab;

  const handleTabChange = (tab: SettingsTab) => {
    setSearchParams({ tab });
  };

  return (
    <div className="space-y-4 max-w-[1200px] mx-auto">
      {/* Page Header */}
      <div>
        <nav className="text-xs text-[var(--muted)] flex items-center gap-1.5 mb-1">
          <span>Hệ thống</span>
          <span>/</span>
          <span className="text-[var(--fg)] font-medium">Cài đặt</span>
        </nav>
        <h1 className="text-lg font-semibold tracking-tight text-[var(--fg)]">
          Cài đặt
        </h1>
        <p className="text-xs text-[var(--muted)] mt-0.5">
          Kết nối máy chủ và cách hiển thị.
        </p>
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Cài đặt hệ thống"
        className="flex items-center gap-1 border-b border-[var(--line)] overflow-x-auto"
      >
        {SETTINGS_TABS.map((tab) => {
          const isSelected = currentTab === tab.key;
          return (
            <button
              key={tab.key}
              role="tab"
              type="button"
              aria-selected={isSelected}
              onClick={() => handleTabChange(tab.key)}
              className={`relative inline-flex items-center gap-1.5 h-9 px-3 text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                isSelected
                  ? "text-[var(--fg)] font-semibold"
                  : "text-[var(--muted)] hover:text-[var(--fg)]"
              }`}
            >
              <span>{tab.label}</span>
              {isSelected && (
                <span
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--accent)]"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Active Tab Panel */}
      <div className="pt-1">
        {currentTab === "connection" ? (
          <ConnectionSettingsCard />
        ) : (
          <DisplaySettingsCard />
        )}
      </div>
    </div>
  );
}
