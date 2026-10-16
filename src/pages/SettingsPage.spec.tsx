import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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
  it("renders page header and tabs with connection panel active by default", () => {
    renderSettingsPage();

    expect(screen.getByRole("heading", { name: "Cài đặt", level: 1 })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Kết nối máy chủ" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    expect(screen.getByRole("tab", { name: "Hiển thị" })).toHaveAttribute(
      "aria-selected",
      "false"
    );
    expect(screen.getByRole("heading", { name: "Kết nối máy chủ", level: 2 })).toBeInTheDocument();
  });

  it("switches to display tab when clicking 'Hiển thị' tab", async () => {
    const user = userEvent.setup();
    renderSettingsPage();

    const displayTab = screen.getByRole("tab", { name: "Hiển thị" });
    await user.click(displayTab);

    expect(displayTab).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("heading", { name: "Hiển thị", level: 2 })).toBeInTheDocument();
  });

  it("loads display panel when url has ?tab=display", () => {
    renderSettingsPage(["/settings?tab=display"]);

    expect(screen.getByRole("tab", { name: "Hiển thị" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    expect(screen.getByRole("heading", { name: "Hiển thị", level: 2 })).toBeInTheDocument();
  });
});
