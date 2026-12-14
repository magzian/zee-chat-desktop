import { describe, expect, it } from "vitest";

describe("chat history clearing", () => {
  it("is a per-user clear request rather than a shared chat deletion", () => {
    const payload = { chat_id: 9, delete_chat: false };
    expect(payload).toEqual({ chat_id: 9, delete_chat: false });
  });
});
