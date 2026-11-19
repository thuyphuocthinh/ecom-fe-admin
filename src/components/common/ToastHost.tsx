import { useEffect } from "react";
import { Toaster, toast } from "sonner";
import { api } from "@/libs/api";

// Initialize Singleton Toast interceptor so any new toast immediately dismisses all previous toasts
let isToastConfigured = false;

function configureSingletonToasts() {
  if (isToastConfigured) return;
  isToastConfigured = true;

  const methods = [
    "success",
    "info",
    "warning",
    "error",
    "custom",
    "message",
    "loading",
  ] as const;

  for (const method of methods) {
    const original = toast[method] as (...args: unknown[]) => unknown;
    (toast as unknown as Record<string, unknown>)[method] = (...args: unknown[]) => {
      toast.dismiss();
      return original(...args);
    };
  }

  const origPromise = toast.promise;
  toast.promise = ((promise: any, data: any) => {
    toast.dismiss();
    return origPromise(promise, data);
  }) as any;
}

configureSingletonToasts();

/**
 * Global toast host component.
 * Catches every failed API call via `api.onError` and displays friendly Vietnamese userMessage.
 * Configured as a singleton toast host: at any time, at most 1 toast is displayed.
 */
export function ToastHost() {
  useEffect(() => {
    return api.onError((error) => {
      if (
        error.status === 503 &&
        typeof window !== "undefined" &&
        !window.location.pathname.startsWith("/maintenance")
      ) {
        window.location.href = "/maintenance";
        return;
      }
      toast.error(error.userMessage);
    });
  }, []);

  return (
    <Toaster
      position="top-right"
      closeButton
      richColors
      visibleToasts={1}
      duration={5000}
    />
  );
}
