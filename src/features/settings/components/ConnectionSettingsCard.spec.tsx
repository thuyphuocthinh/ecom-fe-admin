import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { toast } from "sonner";
import { ConnectionSettingsCard } from "./ConnectionSettingsCard";
import { settingsService } from "../services/settings.service";

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe("ConnectionSettingsCard", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(settingsService, "getConnectionConfig").mockReturnValue({
      useMock: true,
      baseUrl: "http://localhost:3000",
      token: "",
    });
  });

  it("renders connection form controls and initial values", () => {
    render(<ConnectionSettingsCard />);

    expect(screen.getByRole("heading", { name: "Kết nối máy chủ" })).toBeInTheDocument();
    expect(screen.getByLabelText(/Dùng dữ liệu mẫu/i)).toBeChecked();
    expect(screen.getByLabelText("Địa chỉ máy chủ")).toHaveValue("http://localhost:3000");
    expect(screen.getByLabelText("Mã truy cập quản trị (JWT)")).toHaveValue("");
    expect(screen.getByText("Đang dùng dữ liệu mẫu.")).toBeInTheDocument();
  });

  it("saves connection config successfully on submit", async () => {
    const user = userEvent.setup();
    const saveSpy = vi.spyOn(settingsService, "saveConnectionConfig");
    const onSavedMock = vi.fn();

    render(<ConnectionSettingsCard onSaved={onSavedMock} />);

    const baseUrlInput = screen.getByLabelText("Địa chỉ máy chủ");
    await user.clear(baseUrlInput);
    await user.type(baseUrlInput, "http://127.0.0.1:4000");

    const tokenInput = screen.getByLabelText("Mã truy cập quản trị (JWT)");
    await user.type(tokenInput, "test-token-jwt");

    const submitBtn = screen.getByRole("button", { name: "Lưu thay đổi" });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(saveSpy).toHaveBeenCalledWith({
        useMock: true,
        baseUrl: "http://127.0.0.1:4000",
        token: "test-token-jwt",
      });
      expect(toast.success).toHaveBeenCalledWith("Đã lưu cài đặt kết nối");
      expect(onSavedMock).toHaveBeenCalled();
    });
  });

  it("validates baseUrl when useMock is unchecked", async () => {
    const user = userEvent.setup();
    render(<ConnectionSettingsCard />);

    const useMockCheckbox = screen.getByLabelText(/Dùng dữ liệu mẫu/i);
    await user.click(useMockCheckbox); // uncheck mock

    const baseUrlInput = screen.getByLabelText("Địa chỉ máy chủ");
    await user.clear(baseUrlInput);
    await user.type(baseUrlInput, "invalid-url-domain");

    const submitBtn = screen.getByRole("button", { name: "Lưu thay đổi" });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(
        screen.getByText("Địa chỉ máy chủ không hợp lệ (ví dụ: http://localhost:3000).")
      ).toBeInTheDocument();
    });
  });

  it("handles test connection button click", async () => {
    const user = userEvent.setup();
    vi.spyOn(settingsService, "testConnection").mockResolvedValue(true);

    render(<ConnectionSettingsCard />);

    const testBtn = screen.getByRole("button", { name: "Kiểm tra kết nối" });
    await user.click(testBtn);

    await waitFor(() => {
      expect(settingsService.testConnection).toHaveBeenCalledWith("http://localhost:3000");
      expect(toast.success).toHaveBeenCalledWith("Kết nối được tới http://localhost:3000");
    });
  });
});
