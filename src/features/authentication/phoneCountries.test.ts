import { describe, expect, it } from "vitest";
import { getPhoneCountry } from "./phoneCountries";

describe("getPhoneCountry", () => {
  it("resolves Kenya with its matching ISO code and calling code", () => {
    expect(getPhoneCountry("KE")).toMatchObject({ isoCode: "KE", callingCode: "+254" });
  });

  it("defaults an unknown country to Tanzania", () => {
    expect(getPhoneCountry("unknown")).toMatchObject({ isoCode: "TZ", callingCode: "+255" });
  });
});
