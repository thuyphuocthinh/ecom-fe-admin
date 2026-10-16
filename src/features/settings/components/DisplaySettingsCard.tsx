import { useAdminUI, type ThemeMode, type TableDensity } from "@/context/AdminUIContext";
import { Checkbox } from "@/components/ui/Checkbox";

export function DisplaySettingsCard() {
  const {
    theme,
    setTheme,
    density,
    setDensity,
    isCollapsed,
    toggleSidebar,
  } = useAdminUI();

  return (
    <div
      id="set-display"
      className="bg-[var(--surface)] border border-[var(--line)] rounded-lg max-w-2xl overflow-hidden shadow-xs"
    >
      <div className="flex items-center justify-between gap-3 px-3.5 h-11 border-b border-[var(--line)]">
        <h2 className="text-[13px] font-semibold text-[var(--fg)]">
          Hiển thị
        </h2>
      </div>

      <div className="p-4 space-y-5">
        {/* Theme Preference */}
        <fieldset>
          <legend className="block text-[13px] font-medium text-[var(--fg)] mb-1.5">
            Giao diện
          </legend>
          <div
            id="themeSeg"
            role="group"
            aria-label="Tùy chọn giao diện"
            className="inline-flex p-0.5 rounded-md bg-[var(--subtle)] border border-[var(--line)]"
          >
            {(
              [
                { value: "light", label: "Sáng" },
                { value: "dark", label: "Tối" },
                { value: "system", label: "Theo máy" },
              ] as const
            ).map((item) => {
              const isSelected = theme === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  data-v={item.value}
                  aria-pressed={isSelected}
                  onClick={() => setTheme(item.value as ThemeMode)}
                  className={`h-7 px-3 rounded text-xs font-medium cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-[var(--surface)] text-[var(--fg)] shadow-xs font-semibold"
                      : "text-[var(--muted)] hover:text-[var(--fg)]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Table Density */}
        <fieldset>
          <legend className="block text-[13px] font-medium text-[var(--fg)] mb-1.5">
            Mật độ bảng
          </legend>
          <div
            id="densitySeg"
            role="group"
            aria-label="Mật độ bảng biểu"
            className="inline-flex p-0.5 rounded-md bg-[var(--subtle)] border border-[var(--line)]"
          >
            {(
              [
                { value: "comfortable", label: "Thoải mái" },
                { value: "compact", label: "Gọn" },
              ] as const
            ).map((item) => {
              const isSelected = density === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  data-v={item.value}
                  aria-pressed={isSelected}
                  onClick={() => setDensity(item.value as TableDensity)}
                  className={`h-7 px-3 rounded text-xs font-medium cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-[var(--surface)] text-[var(--fg)] shadow-xs font-semibold"
                      : "text-[var(--muted)] hover:text-[var(--fg)]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-[var(--muted)] mt-1.5">
            Chế độ gọn cho phép xem nhiều dòng hơn trên một màn hình.
          </p>
        </fieldset>

        {/* Sidebar Collapse Toggle */}
        <div className="pt-1">
          <Checkbox
            id="cfgCollapsed"
            containerClassName="items-start"
            className="mt-0.5"
            checked={isCollapsed}
            onChange={(e) => toggleSidebar(e.target.checked)}
            label={
              <span>
                <span className="block text-[13px] font-medium text-[var(--fg)]">
                  Thu gọn thanh bên
                </span>
                <span className="text-xs text-[var(--muted)] block font-normal mt-0.5">
                  Chỉ hiện biểu tượng, dành thêm chỗ cho nội dung. Phím tắt: [
                </span>
              </span>
            }
          />
        </div>
      </div>
    </div>
  );
}
