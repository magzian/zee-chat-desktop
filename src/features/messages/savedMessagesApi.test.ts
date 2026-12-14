import { describe, expect, it } from "vitest";
import type { SavedMessage } from "./savedMessagesApi";

describe("saved message contract", () => {
  it("keeps the owning chat available for navigation", () => {
    const message: SavedMessage = { message_id: 5, chat_id: 7, sender_id: 1, message_type: "text", message_content: "Remember this", createdAt: "2026-12-11T12:00:00.000Z", Chat: { chat_id: 7, chat_type: "private" } };
    expect(message.Chat?.chat_id).toBe(message.chat_id);
  });
});
