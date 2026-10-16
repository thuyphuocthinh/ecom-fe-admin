import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button, Checkbox, Input, Textarea } from "@/components/ui";
import {
  connectionConfigSchema,
  type ConnectionConfigFormValues,
} from "../schemas/connection.schema";
import { settingsService } from "../services/settings.service";

export interface ConnectionSettingsCardProps {
  onSaved?: () => void;
}

export function ConnectionSettingsCard({ onSaved }: ConnectionSettingsCardProps) {
  const [isTesting, setIsTesting] = useState(false);
  const initialConfig = settingsService.getConnectionConfig();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ConnectionConfigFormValues>({
    resolver: zodResolver(connectionConfigSchema),
    defaultValues: initialConfig,
  });

  const useMock = watch("useMock");
  const baseUrl = watch("baseUrl");

  const onSubmit = (values: ConnectionConfigFormValues) => {
    settingsService.saveConnectionConfig(values);
    toast.success("Đã lưu cài đặt kết nối");
    onSaved?.();
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    try {
      await settingsService.testConnection(baseUrl);
      toast.success(`Kết nối được tới ${baseUrl.trim().replace(/\/+$/, "")}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      toast.error(msg);
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <form
      id="set-connection"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="bg-[var(--surface)] border border-[var(--line)] rounded-lg max-w-2xl overflow-hidden shadow-xs"
    >
      <div className="flex items-center justify-between gap-3 px-3.5 h-11 border-b border-[var(--line)]">
        <h2 className="text-[13px] font-semibold text-[var(--fg)]">
          Kết nối máy chủ
        </h2>
        <span className="text-[11px] text-[var(--ok)] font-medium bg-[var(--ok-bg)] px-2 py-0.5 rounded-full">
          Trực tuyến
        </span>
      </div>

      <div className="p-4 space-y-4">
        {/* Mock Data Checkbox */}
        <div>
          <Checkbox
            id="cfgUseMock"
            containerClassName="items-start"
            className="mt-0.5"
            {...register("useMock")}
            label={
              <span>
                <span className="block text-[13px] font-medium text-[var(--fg)]">
                  Dùng dữ liệu mẫu
                </span>
                <span className="text-xs text-[var(--muted)] block font-normal mt-0.5">
                  Không cần bật backend. Thay đổi chỉ lưu trong trang này.
                </span>
              </span>
            }
          />
        </div>

        {/* Server Base URL */}
        <div className="space-y-1">
          <label
            htmlFor="cfgBaseUrl"
            className="block text-[13px] font-medium text-[var(--fg)]"
          >
            Địa chỉ máy chủ
          </label>
          <Input
            id="cfgBaseUrl"
            type="url"
            placeholder="http://localhost:4000"
            className="font-mono"
            error={errors.baseUrl?.message}
            {...register("baseUrl")}
          />
          <p className="text-xs text-[var(--muted)]">
            Địa chỉ cổng kết nối của Backend NestJS API (mặc định: http://localhost:4000).
          </p>
        </div>

        {/* Admin JWT Token */}
        <div className="space-y-1">
          <label
            htmlFor="cfgToken"
            className="block text-[13px] font-medium text-[var(--fg)]"
          >
            Mã truy cập quản trị (JWT)
          </label>
          <Textarea
            id="cfgToken"
            rows={3}
            placeholder="Dán mã nhận được sau khi đăng nhập bằng tài khoản quản trị"
            className="font-mono text-xs"
            error={errors.token?.message}
            {...register("token")}
          />
        </div>

        {/* Status text */}
        <p id="cfgStatus" className="text-[13px] text-[var(--muted)]">
          {useMock
            ? "Đang dùng dữ liệu mẫu."
            : baseUrl?.trim()
            ? `Đang trỏ tới ${baseUrl.trim()}.`
            : "Chưa cấu hình địa chỉ máy chủ."}
        </p>
      </div>

      {/* Action Footer */}
      <div className="px-4 py-2.5 border-t border-[var(--line)] flex justify-end gap-2 bg-[var(--subtle)]/20">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={handleTestConnection}
          disabled={isTesting}
          className="cursor-pointer"
        >
          {isTesting ? "Đang kiểm tra..." : "Kiểm tra kết nối"}
        </Button>
        <Button type="submit" variant="primary" size="sm" className="cursor-pointer">
          Lưu thay đổi
        </Button>
      </div>
    </form>
  );
}
