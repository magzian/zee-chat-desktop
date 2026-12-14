import { describe, expect, it } from "vitest";
import { messageConnectionCopy } from "./messageConnectionStatus";

describe("message connection status", () => {
  it("describes a reconnecting conversation without promising delivery", () => {
    expect(messageConnectionCopy("reconnecting")).toEqual({ label: "Reconnecting", detail: "Messages will be ready when the connection returns." });
  });

  it("explains when sending is unavailable", () => {
    expect(messageConnectionCopy("offline").label).toBe("Offline");
  });
});
