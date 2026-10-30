import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Table } from "./Table";
import { Button } from "../Button";

interface Item {
  id: string;
  name: string;
  role?: string;
}

const mockItems: Item[] = [
  { id: "item-1", name: "Sản phẩm 1", role: "USER" },
  { id: "item-2", name: "Sản phẩm 2", role: "USER" },
  { id: "item-3", name: "Sản phẩm 3", role: "ADMIN" },
];

describe("Table Compound Component", () => {
  it("AC-1: handles Select-All, indeterminate state, and toggles BulkBar", async () => {
    const user = userEvent.setup();

    render(
      <Table items={mockItems}>
        <Table.BulkBar>
          {({ selectedCount, clearSelection }) => (
            <div>
              <span>Đã chọn {selectedCount} mục</span>
              <button onClick={clearSelection}>Bỏ chọn</button>
            </div>
          )}
        </Table.BulkBar>
        <Table.Container>
          <Table.Header>
            <Table.Head type="select" ariaLabel="Chọn tất cả" />
            <Table.Head>Tên</Table.Head>
          </Table.Header>
          <Table.Body>
            {(item: Item) => (
              <Table.Row key={item.id} id={item.id} data-testid={`row-${item.id}`}>
                <Table.Cell type="select" itemId={item.id} ariaLabel={`Chọn ${item.name}`} />
                <Table.Cell>{item.name}</Table.Cell>
              </Table.Row>
            )}
          </Table.Body>
        </Table.Container>
      </Table>
    );

    const selectAllCheckbox = screen.getByLabelText("Chọn tất cả") as HTMLInputElement;
    expect(selectAllCheckbox.checked).toBe(false);
    expect(selectAllCheckbox.indeterminate).toBe(false);
    expect(screen.queryByText(/Đã chọn/)).not.toBeInTheDocument();

    // 1. Click select all
    await user.click(selectAllCheckbox);
    expect(selectAllCheckbox.checked).toBe(true);
    expect(selectAllCheckbox.indeterminate).toBe(false);
    expect(screen.getByText("Đã chọn 3 mục")).toBeInTheDocument();

    // 2. Uncheck 1 row -> Indeterminate state
    const row1Checkbox = screen.getByLabelText("Chọn Sản phẩm 1") as HTMLInputElement;
    await user.click(row1Checkbox);
    expect(row1Checkbox.checked).toBe(false);
    expect(selectAllCheckbox.checked).toBe(false);
    expect(selectAllCheckbox.indeterminate).toBe(true);
    expect(screen.getByText("Đã chọn 2 mục")).toBeInTheDocument();

    // 3. Click select all again -> Selects all remaining
    await user.click(selectAllCheckbox);
    expect(selectAllCheckbox.checked).toBe(true);
    expect(selectAllCheckbox.indeterminate).toBe(false);
    expect(screen.getByText("Đã chọn 3 mục")).toBeInTheDocument();

    // 4. Click select all when all are checked -> Unselects all
    await user.click(selectAllCheckbox);
    expect(selectAllCheckbox.checked).toBe(false);
    expect(selectAllCheckbox.indeterminate).toBe(false);
    expect(screen.queryByText(/Đã chọn/)).not.toBeInTheDocument();
  });

  it("AC-2: executes bulk action and automatically clears selection", async () => {
    const user = userEvent.setup();
    const handleBulkAction = vi.fn();

    render(
      <Table items={mockItems}>
        <Table.BulkBar>
          {({ selectedIds, clearSelection }) => (
            <div>
              <span>Bulk Bar</span>
              <Button
                onClick={() => {
                  handleBulkAction(selectedIds);
                  clearSelection();
                }}
              >
                Xóa tất cả
              </Button>
            </div>
          )}
        </Table.BulkBar>
        <Table.Container>
          <Table.Header>
            <Table.Head type="select" ariaLabel="Chọn tất cả" />
            <Table.Head>Tên</Table.Head>
          </Table.Header>
          <Table.Body>
            {(item: Item) => (
              <Table.Row key={item.id} id={item.id}>
                <Table.Cell type="select" itemId={item.id} ariaLabel={`Chọn ${item.name}`} />
                <Table.Cell>{item.name}</Table.Cell>
              </Table.Row>
            )}
          </Table.Body>
        </Table.Container>
      </Table>
    );

    // Select row 1 and row 2
    await user.click(screen.getByLabelText("Chọn Sản phẩm 1"));
    await user.click(screen.getByLabelText("Chọn Sản phẩm 2"));
    expect(screen.getByText("Bulk Bar")).toBeInTheDocument();

    // Click bulk action button
    await user.click(screen.getByRole("button", { name: "Xóa tất cả" }));
    expect(handleBulkAction).toHaveBeenCalledWith(["item-1", "item-2"]);

    // BulkBar should be hidden after clearSelection()
    expect(screen.queryByText("Bulk Bar")).not.toBeInTheDocument();
  });

  it("AC-3: renders loading state with correct colSpan and message", () => {
    render(
      <Table items={[]}>
        <Table.Container>
          <Table.Header>
            <Table.Head>Tên</Table.Head>
            <Table.Head>Giá</Table.Head>
          </Table.Header>
          <Table.Body
            isLoading={true}
            colSpan={2}
            loadingMessage="Đang tải danh sách sản phẩm…"
          />
        </Table.Container>
      </Table>
    );

    const loadingCell = screen.getByText("Đang tải danh sách sản phẩm…");
    expect(loadingCell).toBeInTheDocument();
    expect(loadingCell).toHaveAttribute("colSpan", "2");
  });

  it("AC-4: renders empty state when items is empty and not loading", () => {
    render(
      <Table items={[]}>
        <Table.Container>
          <Table.Header>
            <Table.Head>Tên</Table.Head>
          </Table.Header>
          <Table.Body
            isLoading={false}
            colSpan={1}
            emptyMessage="Không tìm thấy sản phẩm nào phù hợp."
          />
        </Table.Container>
      </Table>
    );

    const emptyCell = screen.getByText("Không tìm thấy sản phẩm nào phù hợp.");
    expect(emptyCell).toBeInTheDocument();
    expect(emptyCell).toHaveAttribute("colSpan", "1");
  });

  it("supports isSelectable filter and hideCheckbox option", async () => {
    const user = userEvent.setup();

    render(
      <Table items={mockItems} isSelectable={(item) => item.role !== "ADMIN"}>
        <Table.BulkBar>
          {({ selectedCount }) => <div>Đã chọn {selectedCount} mục</div>}
        </Table.BulkBar>
        <Table.Container>
          <Table.Header>
            <Table.Head type="select" ariaLabel="Chọn tất cả" />
            <Table.Head>Tên</Table.Head>
          </Table.Header>
          <Table.Body>
            {(item: Item) => {
              const isAdmin = item.role === "ADMIN";
              return (
                <Table.Row key={item.id} id={item.id}>
                  <Table.Cell
                    type="select"
                    itemId={item.id}
                    hideCheckbox={isAdmin}
                    ariaLabel={`Chọn ${item.name}`}
                  />
                  <Table.Cell>{item.name}</Table.Cell>
                </Table.Row>
              );
            }}
          </Table.Body>
        </Table.Container>
      </Table>
    );

    // Select all should only select item-1 and item-2 (item-3 is ADMIN)
    const selectAllCheckbox = screen.getByLabelText("Chọn tất cả") as HTMLInputElement;
    await user.click(selectAllCheckbox);
    expect(screen.getByText("Đã chọn 2 mục")).toBeInTheDocument();

    // item-3 checkbox is hidden
    expect(screen.queryByLabelText("Chọn Sản phẩm 3")).not.toBeInTheDocument();
  });

  it("automatically prunes stale selected IDs when changing pages (Pagination synchronization)", async () => {
    const user = userEvent.setup();
    const page1Items: Item[] = [
      { id: "page1-1", name: "Đơn hàng 1" },
      { id: "page1-2", name: "Đơn hàng 2" },
    ];
    const page2Items: Item[] = [
      { id: "page2-1", name: "Đơn hàng 3" },
      { id: "page2-2", name: "Đơn hàng 4" },
    ];

    const { rerender } = render(
      <Table items={page1Items}>
        <Table.BulkBar>
          {({ selectedCount }) => <div>Đã chọn {selectedCount} mục</div>}
        </Table.BulkBar>
        <Table.Container>
          <Table.Header>
            <Table.Head type="select" ariaLabel="Chọn tất cả" />
            <Table.Head>Tên</Table.Head>
          </Table.Header>
          <Table.Body>
            {(item: Item) => (
              <Table.Row key={item.id} id={item.id}>
                <Table.Cell type="select" itemId={item.id} ariaLabel={`Chọn ${item.name}`} />
                <Table.Cell>{item.name}</Table.Cell>
              </Table.Row>
            )}
          </Table.Body>
        </Table.Container>
      </Table>
    );

    // 1. Select all items on page 1
    await user.click(screen.getByLabelText("Chọn tất cả"));
    expect(screen.getByText("Đã chọn 2 mục")).toBeInTheDocument();

    // 2. Switch to page 2 (rerender with page 2 items)
    rerender(
      <Table items={page2Items}>
        <Table.BulkBar>
          {({ selectedCount }) => <div>Đã chọn {selectedCount} mục</div>}
        </Table.BulkBar>
        <Table.Container>
          <Table.Header>
            <Table.Head type="select" ariaLabel="Chọn tất cả" />
            <Table.Head>Tên</Table.Head>
          </Table.Header>
          <Table.Body>
            {(item: Item) => (
              <Table.Row key={item.id} id={item.id}>
                <Table.Cell type="select" itemId={item.id} ariaLabel={`Chọn ${item.name}`} />
                <Table.Cell>{item.name}</Table.Cell>
              </Table.Row>
            )}
          </Table.Body>
        </Table.Container>
      </Table>
    );

    // Selection from page 1 must be auto-pruned, BulkBar must disappear
    expect(screen.queryByText(/Đã chọn/)).not.toBeInTheDocument();
    const selectAllCheckbox = screen.getByLabelText("Chọn tất cả") as HTMLInputElement;
    expect(selectAllCheckbox.checked).toBe(false);
    expect(selectAllCheckbox.indeterminate).toBe(false);
  });

  it("preserves selection when appending more items (Infinite Load More / Cursor Pagination)", async () => {
    const user = userEvent.setup();
    const initialProducts: Item[] = [
      { id: "prod-1", name: "Sản phẩm 1" },
      { id: "prod-2", name: "Sản phẩm 2" },
    ];
    const expandedProducts: Item[] = [
      ...initialProducts,
      { id: "prod-3", name: "Sản phẩm 3" },
      { id: "prod-4", name: "Sản phẩm 4" },
    ];

    const { rerender } = render(
      <Table items={initialProducts}>
        <Table.BulkBar>
          {({ selectedCount }) => <div>Đã chọn {selectedCount} mục</div>}
        </Table.BulkBar>
        <Table.Container>
          <Table.Header>
            <Table.Head type="select" ariaLabel="Chọn tất cả" />
            <Table.Head>Tên</Table.Head>
          </Table.Header>
          <Table.Body>
            {(item: Item) => (
              <Table.Row key={item.id} id={item.id}>
                <Table.Cell type="select" itemId={item.id} ariaLabel={`Chọn ${item.name}`} />
                <Table.Cell>{item.name}</Table.Cell>
              </Table.Row>
            )}
          </Table.Body>
        </Table.Container>
      </Table>
    );

    // Select prod-1
    await user.click(screen.getByLabelText("Chọn Sản phẩm 1"));
    expect(screen.getByText("Đã chọn 1 mục")).toBeInTheDocument();

    // Append 2 more products via Load More
    rerender(
      <Table items={expandedProducts}>
        <Table.BulkBar>
          {({ selectedCount }) => <div>Đã chọn {selectedCount} mục</div>}
        </Table.BulkBar>
        <Table.Container>
          <Table.Header>
            <Table.Head type="select" ariaLabel="Chọn tất cả" />
            <Table.Head>Tên</Table.Head>
          </Table.Header>
          <Table.Body>
            {(item: Item) => (
              <Table.Row key={item.id} id={item.id}>
                <Table.Cell type="select" itemId={item.id} ariaLabel={`Chọn ${item.name}`} />
                <Table.Cell>{item.name}</Table.Cell>
              </Table.Row>
            )}
          </Table.Body>
        </Table.Container>
      </Table>
    );

    // Previously selected prod-1 remains selected, BulkBar still shows 1
    expect(screen.getByText("Đã chọn 1 mục")).toBeInTheDocument();
    const prod1Checkbox = screen.getByLabelText("Chọn Sản phẩm 1") as HTMLInputElement;
    expect(prod1Checkbox.checked).toBe(true);
    // Header checkbox is indeterminate (1 of 4 selected)
    const selectAllCheckbox = screen.getByLabelText("Chọn tất cả") as HTMLInputElement;
    expect(selectAllCheckbox.checked).toBe(false);
    expect(selectAllCheckbox.indeterminate).toBe(true);
  });
});
