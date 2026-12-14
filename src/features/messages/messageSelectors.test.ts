import { describe, expect, it } from "vitest";
import { mergeMessages } from "./messageSelectors";
import type { Message } from "./messageContracts";

const first: Message = { message_id: 1, chat_id: 10, sender_id: 2, message_type: "text", message_content: "First", createdAt: "2026-12-10T09:00:00.000Z" };
const second: Message = { message_id: 2, chat_id: 10, sender_id: 3, message_type: "text", message_content: "Second", createdAt: "2026-12-10T09:01:00.000Z" };

describe("message merging", () => {
  it("orders history chronologically after receiving reverse-paginated server data", () => expect(mergeMessages([], [second, first]).map((message) => message.message_id)).toEqual([1, 2]));
  it("deduplicates a socket delivery already present in history", () => expect(mergeMessages([first], [{ ...first, message_seen_status: "seen" }])).toEqual([{ ...first, message_seen_status: "seen" }]));
});
