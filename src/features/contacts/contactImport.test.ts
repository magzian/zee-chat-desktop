import { describe, expect, it } from "vitest";
import { parseContactImport } from "./contactImport";

describe("contact import", () => {
  it("keeps valid name and phone-number rows", () => {
    expect(parseContactImport("Amina, +254 700 123 456\nNot enough, 123\nSam, 0712-456-789")).toEqual([{ name: "Amina", number: "+254700123456" }, { name: "Sam", number: "0712456789" }]);
  });
});
