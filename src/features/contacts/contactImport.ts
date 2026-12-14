import type { ContactImport } from "./contactsApi";

const normalizedNumber = (value: string) => value.replace(/[^\d+]/g, "");

export const parseContactImport = (value: string): ContactImport[] => value.split("\n").flatMap((line) => {
  const [name = "", number = ""] = line.split(",", 2).map((part) => part.trim());
  const normalized = normalizedNumber(number);
  return name && normalized.replace(/\D/g, "").length >= 6 ? [{ name, number: normalized }] : [];
});
