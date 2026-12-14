import { describe, expect, it } from "vitest";
import { parsePinnedMessages } from "./messageContracts";

describe("pinned-message parsing", () => {
  it("reads pinned records alongside regular history", () => {
    const payload = { pinned_messages: { Records: [{ message_id: 1, chat_id: 2, sender_id: 3, message_type: "text", message_content: "Important", createdAt: "2026-12-11T12:00:00.000Z", pinned: true }] } };
    expect(parsePinnedMessages(payload)).toMatchObject([{ message_id: 1, pinned: true }]);
  });
});
