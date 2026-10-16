import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DropdownMenu } from "./DropdownMenu";

describe("DropdownMenu Component", () => {
  it("renders trigger element and keeps menu hidden by default", () => {
    render(
      <DropdownMenu
        trigger={<button type="button">Open Menu</button>}
        items={[
          { key: "1", label: "Item 1" },
          { key: "2", label: "Item 2" },
        ]}
      />
    );

    expect(screen.getByRole("button", { name: "Open Menu" })).toBeInTheDocument();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("opens menu when trigger is clicked and closes on item click", async () => {
    const user = userEvent.setup();
    const mockClick = vi.fn();

    render(
      <DropdownMenu
        trigger={<button type="button">Action</button>}
        items={[
          { key: "edit", label: "Sửa", onClick: mockClick },
          { key: "delete", label: "Xóa", danger: true },
        ]}
      />
    );

    const triggerBtn = screen.getByRole("button", { name: "Action" });
    await user.click(triggerBtn);

    expect(screen.getByRole("menu")).toBeInTheDocument();
    const editItem = screen.getByRole("button", { name: "Sửa" });
    expect(editItem).toBeInTheDocument();

    await user.click(editItem);
    expect(mockClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("closes when Escape key is pressed", async () => {
    const user = userEvent.setup();

    render(
      <DropdownMenu
        trigger={<button type="button">Action</button>}
        items={[{ key: "1", label: "Item 1" }]}
      />
    );

    await user.click(screen.getByRole("button", { name: "Action" }));
    expect(screen.getByRole("menu")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });
});
