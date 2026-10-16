import { Outlet } from "react-router";
import { Toaster } from "sonner";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { CommandPalette } from "@/components/common/CommandPalette";

export function AdminLayout() {
  return (
    <div className="flex h-screen overflow-hidden bg-[var(--bg)] text-[var(--fg)]">
      {/* Sidebar navigation */}
      <Sidebar />

      {/* Main column */}
      <div className="flex-1 min-w-0 flex flex-col h-full overflow-hidden">
        <Header />

        {/* Main scrollable body */}
        <main
          id="main"
          tabIndex={-1}
          className="flex-1 overflow-y-auto p-4 lg:p-6"
        >
          <div className="max-w-[1600px] mx-auto">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Global Command Palette */}
      <CommandPalette />

      {/* Toast notifications */}
      <Toaster
        position="bottom-right"
        toastOptions={{
          className:
            "border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--fg)] text-xs font-medium shadow-xl rounded-xl",
        }}
      />
    </div>
  );
}
