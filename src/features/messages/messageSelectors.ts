import type { Message } from "./messageContracts";

export const mergeMessages = (existing: Message[], incoming: Message[]) => {
  const messages = new Map(existing.map((message) => [message.message_id, message]));
  incoming.forEach((message) => messages.set(message.message_id, message));
  return [...messages.values()].sort((left, right) => new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime());
};

export const formatMessageTime = (value: string) => new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date(value));

export const formatMessageDate = (value: string) => new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(new Date(value));
