import { useEffect } from "react";
import { Toaster, toast } from "sonner";
import { api } from "@/libs/api";

/**
 * Global toast host component.
 * Catches every failed API call via `api.onError` and displays friendly Vietnamese userMessage.
 */
export function ToastHost() {
  useEffect(() => api.onError((error) => toast.error(error.userMessage)), []);

  return (
    <Toaster
      position="top-right"
      closeButton
      richColors
      visibleToasts={3}
      duration={6000}
    />
  );
}
