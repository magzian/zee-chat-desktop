import { describe, expect, it } from "vitest";
import { chatListSchema } from "./chatContracts";

describe("chat list contract", () => {
  it("accepts the minimum socket payload needed by the desktop list", () => {
    const result = chatListSchema.parse({
      pagination: { current_page: 1, total_pages: 1, total_records: 1 },
      Chats: [{
        Records: [{ chat_id: 7, chat_type: "private", unseen_count: 2, Messages: [{ message: "Hello" }] }],
        PeerUserData: { user_id: 8, full_name: "Amani" },
      }],
    });

    expect(result.Chats[0].Records[0].chat_id).toBe(7);
    expect(result.Chats[0].PeerUserData.full_name).toBe("Amani");
  });

  it("rejects a chat without the server chat identifier", () => {
    expect(() => chatListSchema.parse({ pagination: null, Chats: [{ Records: [{ chat_type: "private" }], PeerUserData: { user_id: 8 } }] })).toThrow();
  });
});
