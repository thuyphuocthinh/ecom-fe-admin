import { DisplaySettingsCard } from "@/features/settings";

export function SettingsPage() {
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
          Cách trang quản trị hiển thị trên máy này.
        </p>
      </div>

      <DisplaySettingsCard />
    </div>
  );
}
