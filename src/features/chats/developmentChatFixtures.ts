import type { ChatListItem } from "./chatContracts";

const fixture = (chatId: number, name: string, message: string, messageType: string, options?: { group?: boolean; unread?: number; pinned?: boolean }) => ({
  Records: [{
    chat_id: chatId,
    chat_type: options?.group ? "group" : "private",
    chat_name: options?.group ? name : null,
    unseen_count: options?.unread ?? 0,
    participants: [{ is_pinned: options?.pinned ?? false }],
    Messages: [{ message, message_type: messageType, createdAt: "2026-12-13T10:31:00.000Z" }],
  }],
  PeerUserData: { user_id: chatId + 10_000, full_name: options?.group ? null : name, user_name: name.toLocaleLowerCase().replaceAll(/[^a-z0-9]+/g, "_"), profile_pic: null },
} satisfies ChatListItem);

export const developmentChatFixtures: ChatListItem[] = [
  fixture(90_001, "Amina Hassan", "I’ll send the final notes this morning.", "text", { unread: 3, pinned: true }),
  fixture(90_002, "Weekend plans", "Photo", "image", { group: true, unread: 7 }),
  fixture(90_003, "Maya Johnson", "Can we review the new conversation layout?", "text"),
  fixture(90_004, "Product design circle", "Document", "doc", { group: true, unread: 1 }),
  fixture(90_005, "Kelvin Otieno", "Voice message", "voice"),
  fixture(90_006, "Nia Wanjiku", "Shared a location", "location", { unread: 12 }),
  fixture(90_007, "A very long contact name for layout testing", "A longer preview checks truncation in the chat list.", "text"),
];
