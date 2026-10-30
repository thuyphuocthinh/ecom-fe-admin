import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { AdminUIProvider, useAdminUI, useCommandPalette } from "./AdminUIContext";

describe("AdminUIContext", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = "";
  });

  it("provides default UI state and updates theme", () => {
    const { result } = renderHook(() => useAdminUI(), {
      wrapper: AdminUIProvider,
    });

    expect(result.current.theme).toBe("dark");

    act(() => {
      result.current.setTheme("light");
    });

    expect(result.current.theme).toBe("light");
    expect(localStorage.getItem("ecom_admin_theme")).toBe("light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);

    act(() => {
      result.current.setTheme("dark");
    });
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("toggles sidebar collapsed state and saves to localStorage", () => {
    const { result } = renderHook(() => useAdminUI(), {
      wrapper: AdminUIProvider,
    });

    expect(result.current.isCollapsed).toBe(false);

    act(() => {
      result.current.toggleSidebar();
    });

    expect(result.current.isCollapsed).toBe(true);
    expect(localStorage.getItem("ecom_admin_collapsed")).toBe("true");

    act(() => {
      result.current.toggleSidebar(false);
    });
    expect(result.current.isCollapsed).toBe(false);
  });

  it("updates table density and sets --row-y CSS property", () => {
    const { result } = renderHook(() => useAdminUI(), {
      wrapper: AdminUIProvider,
    });

    expect(result.current.density).toBe("comfortable");

    act(() => {
      result.current.setDensity("compact");
    });

    expect(result.current.density).toBe("compact");
    expect(localStorage.getItem("ecom_admin_density")).toBe("compact");
    expect(document.documentElement.style.getPropertyValue("--row-y")).toBe("6px");
  });

  it("isolates CommandPalette state so toggling cmd does not mutate useAdminUI reference", () => {
    let adminUIRef: ReturnType<typeof useAdminUI> | undefined;

    const { result: adminUIResult } = renderHook(
      () => {
        const val = useAdminUI();
        adminUIRef = val;
        return val;
      },
      { wrapper: AdminUIProvider }
    );

    const { result: cmdResult } = renderHook(() => useCommandPalette(), {
      wrapper: AdminUIProvider,
    });

    expect(cmdResult.current.isCmdOpen).toBe(false);

    act(() => {
      cmdResult.current.toggleCmd();
    });

    expect(cmdResult.current.isCmdOpen).toBe(true);
    // Verifies that AdminUI context reference did not re-calculate
    expect(adminUIResult.current).toBe(adminUIRef);
  });
});
