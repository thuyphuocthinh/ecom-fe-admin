import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect } from "vitest";
import { AdminUIProvider } from "@/context/AdminUIContext";
import { DisplaySettingsCard } from "./DisplaySettingsCard";

function renderDisplaySettings() {
  return render(
    <AdminUIProvider>
      <DisplaySettingsCard />
    </AdminUIProvider>
  );
}

describe("DisplaySettingsCard", () => {
  it("renders theme, density and sidebar controls", () => {
    renderDisplaySettings();

    expect(screen.getByRole("heading", { name: "Hiển thị" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sáng" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tối" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Theo máy" })).toBeInTheDocument();

    expect(screen.getByRole("button", { name: "Thoải mái" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Gọn" })).toBeInTheDocument();

    expect(screen.getByLabelText(/Thu gọn thanh bên/i)).toBeInTheDocument();
  });

  it("switches theme when clicking theme buttons", async () => {
    const user = userEvent.setup();
    renderDisplaySettings();

    const lightBtn = screen.getByRole("button", { name: "Sáng" });
    await user.click(lightBtn);

    expect(lightBtn).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement).toHaveAttribute("data-theme", "light");

    const darkBtn = screen.getByRole("button", { name: "Tối" });
    await user.click(darkBtn);

    expect(darkBtn).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
  });

  it("switches density when clicking density buttons", async () => {
    const user = userEvent.setup();
    renderDisplaySettings();

    const compactBtn = screen.getByRole("button", { name: "Gọn" });
    await user.click(compactBtn);

    expect(compactBtn).toHaveAttribute("aria-pressed", "true");

    const comfortableBtn = screen.getByRole("button", { name: "Thoải mái" });
    await user.click(comfortableBtn);

    expect(comfortableBtn).toHaveAttribute("aria-pressed", "true");
  });

  it("toggles sidebar collapse checkbox", async () => {
    const user = userEvent.setup();
    renderDisplaySettings();

    const collapseCheckbox = screen.getByLabelText(/Thu gọn thanh bên/i);
    expect(collapseCheckbox).not.toBeChecked();

    await user.click(collapseCheckbox);
    expect(collapseCheckbox).toBeChecked();

    await user.click(collapseCheckbox);
    expect(collapseCheckbox).not.toBeChecked();
  });
});
