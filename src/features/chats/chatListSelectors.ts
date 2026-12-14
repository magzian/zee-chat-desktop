import type { ChatListItem } from "./chatContracts";

export type ChatListFilter = "all" | "unread" | "groups";

export const getChatRecord = (item: ChatListItem) => item.Records[0];

export const getChatTitle = (item: ChatListItem) => {
  const chat = getChatRecord(item);
  if (chat.is_personal_chat) return "Notes to self";
  if (chat.chat_type === "group") return chat.chat_name ?? "Untitled group";
  return item.PeerUserData.full_name ?? item.PeerUserData.user_name ?? "Unknown contact";
};

export const getLastMessage = (item: ChatListItem) => {
  const message = getChatRecord(item).Messages?.[0];
  const mediaPreview: Record<string, string> = { image: "Image", gif: "GIF", video: "Video", voice: "Voice message", doc: "Document", location: "Location" };
  if (message?.message_type && mediaPreview[message.message_type]) return mediaPreview[message.message_type];
  const content = message?.message_content || message?.message;
  if (content) return content;
  return message?.message_type ? mediaPreview[message.message_type] ?? "Message" : "No messages yet";
};

export const isImagePreview = (item: ChatListItem) => getChatRecord(item).Messages?.[0]?.message_type === "image";

export const filterChatList = (chats: ChatListItem[], filter: ChatListFilter, search: string) => {
  const normalizedSearch = search.trim().toLocaleLowerCase();
  return chats.filter((item) => {
    const chat = getChatRecord(item);
    if (filter === "unread" && !chat.unseen_count) return false;
    if (filter === "groups" && chat.chat_type !== "group") return false;
    return !normalizedSearch || getChatTitle(item).toLocaleLowerCase().includes(normalizedSearch);
  });
};
