import { getCountries, getCountryCallingCode, type CountryCode } from "libphonenumber-js";

export type PhoneCountry = {
  isoCode: CountryCode;
  callingCode: string;
  name: string;
};

const displayNames = new Intl.DisplayNames(["en"], { type: "region" });

export const phoneCountries: PhoneCountry[] = getCountries()
  .map((isoCode) => ({
    isoCode,
    callingCode: `+${getCountryCallingCode(isoCode)}`,
    name: displayNames.of(isoCode) || isoCode,
  }))
  .sort((left, right) => left.name.localeCompare(right.name));

export const getPhoneCountry = (isoCode: string) =>
  phoneCountries.find((country) => country.isoCode === isoCode) || phoneCountries.find((country) => country.isoCode === "TZ")!;
