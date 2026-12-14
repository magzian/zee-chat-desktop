import { afterEach, describe, expect, it, vi } from "vitest";
import { httpClient } from "../../api/httpClient";
import { sendTextMessage } from "./messageApi";

describe("message delivery API", () => {
  afterEach(() => vi.restoreAllMocks());

  it("rejects a text send when the API reports status false", async () => {
    vi.spyOn(httpClient, "post").mockResolvedValue({ data: { status: false, message: "Message delivery failed" } });

    await expect(sendTextMessage(7, "private", "Hello")).rejects.toThrow("Message delivery failed");
  });

  it("returns a successful text send response", async () => {
    vi.spyOn(httpClient, "post").mockResolvedValue({ data: { status: true, message: "Sent" } });

    await expect(sendTextMessage(7, "private", "Hello")).resolves.toMatchObject({ status: true });
  });
});
