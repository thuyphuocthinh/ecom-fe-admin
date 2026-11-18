import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { AdminUIProvider, useCommandPalette } from "@/context/AdminUIContext";
import { CommandPalette } from "./CommandPalette";

vi.mock("@/hooks/usePermission", () => ({
  usePermission: () => ({
    hasPermission: () => true,
    hasAnyPermission: () => true,
    hasAllPermissions: () => true,
  }),
}));

function TriggerComponent() {
  const { toggleCmd } = useCommandPalette();
  return <button onClick={toggleCmd}>Open Command Palette</button>;
}

describe("CommandPalette Component", () => {
  it("opens when triggered and filters command list", async () => {
    const user = userEvent.setup();

    render(
      <AdminUIProvider>
        <MemoryRouter>
          <TriggerComponent />
          <CommandPalette />
        </MemoryRouter>
      </AdminUIProvider>
    );

    // Modal is initially not present
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    // Click trigger button
    await user.click(screen.getByRole("button", { name: /open command palette/i }));

    // Modal dialog is now visible
    const dialog = screen.getByRole("dialog", { name: /tìm kiếm nhanh/i });
    expect(dialog).toBeInTheDocument();

    // Search input exists and filters commands
    const input = screen.getByRole("combobox");
    expect(input).toBeInTheDocument();

    await user.type(input, "sản phẩm");
    expect(screen.getByText(/sản phẩm & biến thể sku/i)).toBeInTheDocument();
    expect(screen.queryByText(/quản lý kho hàng/i)).not.toBeInTheDocument();
  });

  it("closes when Escape key is pressed", async () => {
    const user = userEvent.setup();

    render(
      <AdminUIProvider>
        <MemoryRouter>
          <TriggerComponent />
          <CommandPalette />
        </MemoryRouter>
      </AdminUIProvider>
    );

    await user.click(screen.getByRole("button", { name: /open command palette/i }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
