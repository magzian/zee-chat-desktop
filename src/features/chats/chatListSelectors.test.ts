import { describe, expect, it } from "vitest";
import { filterChatList, getLastMessage, isImagePreview } from "./chatListSelectors";
import type { ChatListItem } from "./chatContracts";

const chats: ChatListItem[] = [
  { Records: [{ chat_id: 1, chat_type: "private", unseen_count: 2 }], PeerUserData: { user_id: 2, full_name: "Amani" } },
  { Records: [{ chat_id: 2, chat_type: "group", chat_name: "Weekend plans" }], PeerUserData: { user_id: 3, full_name: "Zee" } },
];

describe("chat list filtering", () => {
  it("keeps filters local and returns only unread chats", () => expect(filterChatList(chats, "unread", "")).toHaveLength(1));
  it("matches group chats by name", () => expect(filterChatList(chats, "groups", "weekend")).toHaveLength(1));
  it("uses the production message content for a text preview", () => {
    const chat: ChatListItem = { Records: [{ chat_id: 3, chat_type: "private", Messages: [{ message_content: "I'll send the final notes this morning.", message_type: "text" }] }], PeerUserData: { user_id: 4, full_name: "Amina" } };
    expect(getLastMessage(chat)).toBe("I'll send the final notes this morning.");
  });
  it("labels images instead of exposing their storage path", () => {
    const chat: ChatListItem = { Records: [{ chat_id: 4, chat_type: "private", Messages: [{ message_content: "gs://zee-chat-c1c20.firebasestorage.app/chat-media/4/21/content-photo.jpg", message_type: "image" }] }], PeerUserData: { user_id: 5, full_name: "Amina" } };
    expect(getLastMessage(chat)).toBe("Image");
    expect(isImagePreview(chat)).toBe(true);
  });
});
