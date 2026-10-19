import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { MemoryRouter } from "react-router";
import { AdminUIProvider } from "@/context/AdminUIContext";
import { SettingsPage } from "./SettingsPage";

function renderSettingsPage(initialEntries = ["/settings"]) {
  return render(
    <AdminUIProvider>
      <MemoryRouter initialEntries={initialEntries}>
        <SettingsPage />
      </MemoryRouter>
    </AdminUIProvider>
  );
}

describe("SettingsPage Integration", () => {
  it("renders the page header and the display settings", () => {
    renderSettingsPage();

    expect(screen.getByRole("heading", { name: "Cài đặt", level: 1 })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Hiển thị", level: 2 })).toBeInTheDocument();
  });

  it("has no server connection settings: the API address is fixed and the login comes from signing in", () => {
    renderSettingsPage();

    expect(screen.queryByText(/Kết nối máy chủ/)).toBeNull();
    expect(screen.queryByText(/dữ liệu mẫu/i)).toBeNull();
    expect(screen.queryByLabelText(/Mã truy cập/)).toBeNull();
    expect(screen.queryByRole("tablist")).toBeNull();
  });

  it("still shows the display panel for an old ?tab=connection link", () => {
    renderSettingsPage(["/settings?tab=connection"]);

    expect(screen.getByRole("heading", { name: "Hiển thị", level: 2 })).toBeInTheDocument();
  });
});
