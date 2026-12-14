export type MessageConnectionState = "connected" | "reconnecting" | "offline";

export const messageConnectionCopy = (state: MessageConnectionState) => {
  if (state === "connected") return { label: "Connected", detail: "Messages are ready to send." };
  if (state === "reconnecting") return { label: "Reconnecting", detail: "Messages will be ready when the connection returns." };
  return { label: "Offline", detail: "Check your connection, then try again." };
};
