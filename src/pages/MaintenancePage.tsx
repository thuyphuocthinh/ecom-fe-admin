import { Icon } from "@/components/common/Icon";
import { Button } from "@/components/ui";

export function MaintenancePage() {
  const handleReload = () => {
    window.location.href = "/";
  };

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
      <div className="w-16 h-16 rounded-2xl bg-[var(--brand-tint)] text-[var(--brand)] flex items-center justify-center mb-6 shadow-sm">
        <Icon name="settings" size={32} />
      </div>

      <span className="mb-2 inline-flex items-center rounded-full bg-[var(--surface-sunken)] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
        Mã lỗi: 503 • Hệ thống tạm dừng
      </span>

      <h1 className="text-3xl font-bold tracking-tight text-[var(--fg)] mb-2">
        Hệ Thống Quản Trị Đang Bảo Trì
      </h1>
      <p className="text-[var(--muted)] max-w-md mb-6 leading-relaxed text-sm">
        Backend đang trong quá trình bảo trì hoặc nâng cấp cơ sở dữ liệu. Mọi thao tác ghi nhận đơn hàng và cập nhật dữ liệu tạm thời dừng lại để đảm bảo tính toàn vẹn.
      </p>

      <div className="flex gap-3">
        <Button variant="primary" size="md" onClick={handleReload}>
          Tải lại trang quản trị
        </Button>
      </div>
    </div>
  );
}

export default MaintenancePage;
