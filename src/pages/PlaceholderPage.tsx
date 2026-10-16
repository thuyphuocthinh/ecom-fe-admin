import { Icon } from "@/components/common/Icon";

interface PlaceholderPageProps {
  title: string;
  description: string;
}

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-bold tracking-tight text-[var(--fg)]">{title}</h1>
        <p className="text-xs text-[var(--muted)]">{description}</p>
      </div>

      <div className="p-8 rounded-2xl border border-[var(--line)] bg-[var(--surface)] text-center flex flex-col items-center justify-center space-y-3 min-h-[360px]">
        <div className="w-12 h-12 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center">
          <Icon name="sparkles" size={24} />
        </div>
        <div className="max-w-md">
          <h3 className="font-semibold text-sm text-[var(--fg)]">Trạng thái phân hệ</h3>
          <p className="text-xs text-[var(--muted)] mt-1">
            Giao diện đã được tích hợp vào khung điều hướng Admin Shell. Sẵn sàng cho triển khai nghiệp vụ chi tiết.
          </p>
        </div>
      </div>
    </div>
  );
}
