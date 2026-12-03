import { RouterProvider } from "react-router";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/libs/queryClient";
import { AdminUIProvider } from "@/context/AdminUIContext";
import { AuthProvider } from "@/features/auth/context/AuthContext";
import { SocketProvider } from "@/providers/SocketProvider";
import { ToastHost } from "@/components/common/ToastHost";
import { router } from "@/routes";

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AdminUIProvider>
        <AuthProvider>
          <SocketProvider>
            <ToastHost />
            <RouterProvider router={router} />
          </SocketProvider>
        </AuthProvider>
      </AdminUIProvider>
    </QueryClientProvider>
  );
}

export default App;
