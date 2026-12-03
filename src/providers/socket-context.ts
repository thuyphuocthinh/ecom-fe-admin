import { createContext, useContext } from "react";
import type { Socket } from "socket.io-client";
import type { SocketConnectionStatus } from "@/libs/socket/socket-client";

export interface SocketContextValue {
  socket: Socket | null;
  status: SocketConnectionStatus;
  isReady: boolean;
}

export const SocketContext = createContext<SocketContextValue>({
  socket: null,
  status: "idle",
  isReady: false,
});

export function useSocket(): SocketContextValue {
  return useContext(SocketContext);
}
