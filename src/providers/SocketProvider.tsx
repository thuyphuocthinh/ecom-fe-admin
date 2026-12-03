import {
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { useAuth } from "@/features/auth/context/AuthContext";
import { socketClient } from "@/libs/socket/socket-client";
import { SocketContext, type SocketContextValue } from "./socket-context";
import { SocketSynchronizer } from "./SocketSynchronizer";

export function SocketProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const isAuthenticated = Boolean(user);

  const snapshot = useSyncExternalStore(
    socketClient.subscribe,
    socketClient.getSnapshot,
  );

  useEffect(() => {
    if (isAuthenticated) {
      socketClient.connect();
      return () => {
        socketClient.disconnect(false);
      };
    }

    socketClient.disconnect(true);
  }, [isAuthenticated]);

  const value = useMemo<SocketContextValue>(
    () =>
      isAuthenticated
        ? snapshot
        : { socket: null, status: "idle", isReady: false },
    [isAuthenticated, snapshot],
  );

  return (
    <SocketContext.Provider value={value}>
      <SocketSynchronizer />
      {children}
    </SocketContext.Provider>
  );
}
