import { useCallback, useState } from "react";

export function useTurnstile() {
  const siteKey =
    (import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined)?.trim() ??
    "";
  const isEnabled = siteKey.length > 0;
  const [token, setToken] = useState("");
  const [resetKey, setResetKey] = useState(0);

  const onVerify = useCallback((nextToken: string) => {
    setToken(nextToken);
  }, []);

  const onExpireOrError = useCallback(() => {
    setToken("");
  }, []);

  const reset = useCallback(() => {
    setToken("");
    setResetKey((prev) => prev + 1);
  }, []);

  return {
    siteKey,
    isEnabled,
    token,
    resetKey,
    isReady: !isEnabled || token.length > 0,
    onVerify,
    onExpireOrError,
    reset,
  };
}
