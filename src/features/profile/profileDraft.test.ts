import { describe, expect, it } from "vitest";
import { changedProfileFields, profileDraftFromUser } from "./profileDraft";

describe("profile drafts", () => {
  const initial = profileDraftFromUser({ user_id: 1, full_name: "Zee", user_name: "zee", mute_messages: true, is_private: true });

  it("does not submit unchanged settings", () => {
    expect(changedProfileFields(initial, initial)).toEqual({});
  });

  it("submits only the values that changed", () => {
    expect(changedProfileFields(initial, { ...initial, bio: "Available", privateProfile: false })).toEqual({ bio: "Available", is_private: false });
  });
});
