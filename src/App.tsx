import { BrowserRouter } from "react-router";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/libs/queryClient";
import { AdminUIProvider } from "@/context/AdminUIContext";
import { ToastHost } from "@/components/common/ToastHost";
import { AppRoutes } from "@/routes";

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AdminUIProvider>
        <ToastHost />
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AdminUIProvider>
    </QueryClientProvider>
  );
}

export default App;
