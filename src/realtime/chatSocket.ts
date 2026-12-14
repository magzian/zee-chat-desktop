import { io, type Socket } from "socket.io-client";
import { environment } from "../api/environment";

let socket: Socket | undefined;
const socketSubscribers = new Set<(nextSocket: Socket | undefined) => void>();

const notifySocketSubscribers = () => socketSubscribers.forEach((subscriber) => subscriber(socket));

export const connectChatSocket = (token: string) => {
  socket?.disconnect();
  socket = io(environment.socketUrl, {
    path: "/socket",
    auth: { token },
    extraHeaders: { token },
    transports: ["websocket", "polling"],
    reconnectionAttempts: 5,
    reconnectionDelay: 750,
    reconnectionDelayMax: 5_000,
    timeout: 10_000,
  });
  notifySocketSubscribers();
  return socket;
};

export const disconnectChatSocket = () => {
  socket?.disconnect();
  socket = undefined;
  notifySocketSubscribers();
};

export const emitSocketEvent = (event: string, payload: unknown) => socket?.emit(event, payload);

export const getChatSocket = () => socket;

export const subscribeToChatSocket = (subscriber: (nextSocket: Socket | undefined) => void) => {
  socketSubscribers.add(subscriber);
  subscriber(socket);
  return () => socketSubscribers.delete(subscriber);
};
