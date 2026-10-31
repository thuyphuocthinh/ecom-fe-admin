import { renderHook, act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect } from "vitest";
import { MemoryRouter } from "react-router";
import type { ReactNode } from "react";
import { useUrlFilters } from "./useUrlFilters";
import { DebouncedSearchInput } from "@/components/ui/DebouncedSearchInput";

describe("useUrlFilters - Zero Infinite Loop & Memory Stability Tests", () => {
  it("initializes with default values when URL has no params", () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <MemoryRouter initialEntries={["/admin/orders"]}>{children}</MemoryRouter>
    );

    const { result } = renderHook(
      () =>
        useUrlFilters({
          defaultValues: { status: "", query: "", period: 0 },
        }),
      { wrapper }
    );

    expect(result.current.filters).toEqual({
      status: "",
      query: "",
      period: 0,
    });
  });

  it("parses URL search params with proper type coercion and aliases", () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <MemoryRouter initialEntries={["/admin/orders?status=CONFIRMED&q=Nguyen&period=30"]}>
        {children}
      </MemoryRouter>
    );

    const { result } = renderHook(
      () =>
        useUrlFilters({
          defaultValues: { status: "", query: "", period: 0 },
          aliasMap: { query: ["q"] },
        }),
      { wrapper }
    );

    expect(result.current.filters.status).toBe("CONFIRMED");
    expect(result.current.filters.query).toBe("Nguyen"); // Read from alias ?q
    expect(result.current.filters.period).toBe(30); // Coerced to number
  });

  it("updates a single filter without losing other filters and removes empty values", () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <MemoryRouter initialEntries={["/admin/orders?status=CONFIRMED&query=Nguyen"]}>
        {children}
      </MemoryRouter>
    );

    const { result } = renderHook(
      () =>
        useUrlFilters({
          defaultValues: { status: "", query: "", period: 0 },
        }),
      { wrapper }
    );

    // Change status: query must be preserved!
    act(() => {
      result.current.setFilter("status", "SHIPPING");
    });
    expect(result.current.filters.status).toBe("SHIPPING");
    expect(result.current.filters.query).toBe("Nguyen");

    // Setting query to empty string should delete it from URL
    act(() => {
      result.current.setFilter("query", "");
    });
    expect(result.current.filters.query).toBe("");
    expect(result.current.searchParams.get("query")).toBeNull();
  });

  it("maintains referential identity when re-rendered with identical URL (guarantees NO loop)", () => {
    let renderCount = 0;
    const wrapper = ({ children }: { children: ReactNode }) => (
      <MemoryRouter initialEntries={["/admin/products?status=PUBLISHED"]}>
        {children}
      </MemoryRouter>
    );

    const { result, rerender } = renderHook(
      () => {
        renderCount++;
        // Passes brand new object literal every render!
        return useUrlFilters({
          defaultValues: { status: "", q: "" },
        });
      },
      { wrapper }
    );

    const firstFiltersRef = result.current.filters;

    // Rerender parent component 5 times
    rerender();
    rerender();
    rerender();

    // Verify filters reference is IDENTICAL (===), not recreated
    expect(result.current.filters).toBe(firstFiltersRef);
    expect(renderCount).toBe(4); // Only parent re-renders, no loop!
  });

  it("No-Op guard prevents setSearchParams if same value is passed", () => {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <MemoryRouter initialEntries={["/admin/products?status=PUBLISHED"]}>
        {children}
      </MemoryRouter>
    );

    const { result } = renderHook(
      () =>
        useUrlFilters({
          defaultValues: { status: "", q: "" },
        }),
      { wrapper }
    );

    const initialFiltersRef = result.current.filters;

    // Setting exact same value
    act(() => {
      result.current.setFilter("status", "PUBLISHED");
    });

    // Reference remains identical because no state changed
    expect(result.current.filters).toBe(initialFiltersRef);
  });

  it("integrates seamlessly with DebouncedSearchInput without loop", async () => {
    const user = userEvent.setup();
    let renderCount = 0;

    function TestComponent() {
      renderCount++;
      const { filters, setFilter } = useUrlFilters({
        defaultValues: { q: "" },
      });

      return (
        <div>
          <span data-testid="current-q">{filters.q}</span>
          <DebouncedSearchInput
            value={filters.q}
            onSearch={(query) => setFilter("q", query)}
            debounceMs={50}
            placeholder="Search..."
          />
        </div>
      );
    }

    render(
      <MemoryRouter initialEntries={["/test"]}>
        <TestComponent />
      </MemoryRouter>
    );

    const input = screen.getByPlaceholderText("Search...");
    await user.type(input, "shoes");

    // Wait for debounce and state propagation
    await new Promise((r) => setTimeout(r, 100));

    expect(screen.getByTestId("current-q")).toHaveTextContent("shoes");
    expect(renderCount).toBeLessThan(15);
  });
});
