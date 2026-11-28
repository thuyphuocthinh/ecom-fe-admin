import { lazy, Suspense } from "react";
import { Outlet } from "react-router";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { CommandPalette } from "@/components/common/CommandPalette";

const AiAssistantWidget = lazy(() =>
  import("@/features/ai-assistant").then((m) => ({
    default: m.AiAssistantWidget,
  })),
);

export function AdminLayout() {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-[var(--bg)] text-[var(--fg)]">
      {/* Sidebar navigation */}
      <Sidebar />

      {/* Main column */}
      <div className="flex-1 min-w-0 min-h-0 flex flex-col h-full overflow-hidden">
        <Header />

        {/* Main scrollable body */}
        <main
          id="main"
          tabIndex={-1}
          className="flex-1 min-h-0 overflow-y-auto p-4 lg:p-6 flex flex-col"
        >
          <div className="max-w-[1600px] w-full mx-auto flex-1 flex flex-col min-h-0">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Global Command Palette */}
      <CommandPalette />

      {/* Floating Admin AI Copilot Overlay */}
      <Suspense fallback={null}>
        <AiAssistantWidget />
      </Suspense>
    </div>
  );
}
