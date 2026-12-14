import { describe, expect, it } from "vitest";
import { mediaFilename } from "./mediaDownload";

describe("media filename", () => {
  it("uses the decoded final URL segment when available", () => expect(mediaFilename("https://storage.example/chat/My%20photo.jpg", "fallback")).toBe("My photo.jpg"));
  it("uses the fallback for non-URL media values", () => expect(mediaFilename("not-a-url", "document")).toBe("document"));
});
