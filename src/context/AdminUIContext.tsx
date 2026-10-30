import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from "react";
import {
  CommandPaletteProvider,
  useCommandPalette,
} from "./CommandPaletteContext";

export { CommandPaletteProvider, useCommandPalette };

export type ThemeMode = "light" | "dark" | "system";
export type TableDensity = "comfortable" | "compact";

interface AdminUIContextType {
  isCollapsed: boolean;
  toggleSidebar: (force?: boolean) => void;
  theme: ThemeMode;
  setTheme: (t: ThemeMode) => void;
  density: TableDensity;
  setDensity: (d: TableDensity) => void;
}

const AdminUIContext = createContext<AdminUIContextType | undefined>(undefined);

export function AdminUIProvider({ children }: { children: React.ReactNode }) {
  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    return localStorage.getItem("ecom_admin_collapsed") === "true";
  });

  const [theme, setThemeState] = useState<ThemeMode>(() => {
    return (localStorage.getItem("ecom_admin_theme") as ThemeMode) || "dark";
  });

  const [density, setDensityState] = useState<TableDensity>(() => {
    return (
      (localStorage.getItem("ecom_admin_density") as TableDensity) ||
      "comfortable"
    );
  });

  const toggleSidebar = useCallback((force?: boolean) => {
    setIsCollapsed((prev) => {
      const next = typeof force === "boolean" ? force : !prev;
      localStorage.setItem("ecom_admin_collapsed", String(next));
      return next;
    });
  }, []);

  const setTheme = useCallback((t: ThemeMode) => {
    setThemeState(t);
    localStorage.setItem("ecom_admin_theme", t);
  }, []);

  const setDensity = useCallback((d: TableDensity) => {
    setDensityState(d);
    localStorage.setItem("ecom_admin_density", d);
  }, []);

  // Sync theme to HTML root element
  useEffect(() => {
    const root = document.documentElement;
    const isDark =
      theme === "dark" ||
      (theme === "system" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);

    if (isDark) {
      root.classList.add("dark");
      root.setAttribute("data-theme", "dark");
    } else {
      root.classList.remove("dark");
      root.setAttribute("data-theme", "light");
    }
  }, [theme]);

  // Sync density row-y variable
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--row-y", density === "compact" ? "6px" : "10px");
  }, [density]);

  // Global keyboard shortcuts for layout (e.g. sidebar)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable;

      // [ key for Sidebar toggle (when not typing in inputs)
      if (e.key === "[" && !isInput && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        toggleSidebar();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleSidebar]);

  const value = useMemo<AdminUIContextType>(
    () => ({
      isCollapsed,
      toggleSidebar,
      theme,
      setTheme,
      density,
      setDensity,
    }),
    [isCollapsed, toggleSidebar, theme, setTheme, density, setDensity]
  );

  return (
    <AdminUIContext.Provider value={value}>
      <CommandPaletteProvider>{children}</CommandPaletteProvider>
    </AdminUIContext.Provider>
  );
}

export function useAdminUI() {
  const context = useContext(AdminUIContext);
  if (!context) {
    throw new Error("useAdminUI must be used within an AdminUIProvider");
  }
  return context;
}
