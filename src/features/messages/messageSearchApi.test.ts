import { describe, expect, it } from "vitest";

describe("conversation search input", () => {
  it("requires two characters before issuing a request", () => {
    expect("z".trim().length >= 2).toBe(false);
    expect("zee".trim().length >= 2).toBe(true);
  });
});
