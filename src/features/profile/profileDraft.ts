import type { AuthenticatedUser } from "../authentication/authenticationApi";
import type { Profile, ProfileUpdate } from "./profileApi";

export type ProfileDraft = {
  fullName: string;
  username: string;
  bio: string;
  muteMessages: boolean;
  privateProfile: boolean;
};

export const profileDraftFromUser = (user: AuthenticatedUser | Profile | null): ProfileDraft => ({
  fullName: user?.full_name || "",
  username: user?.user_name || "",
  bio: user?.bio || "",
  muteMessages: user?.mute_messages ?? false,
  privateProfile: user?.is_private ?? false,
});

export const changedProfileFields = (initial: ProfileDraft, current: ProfileDraft): ProfileUpdate => {
  const update: ProfileUpdate = {};
  if (initial.fullName !== current.fullName) update.full_name = current.fullName.trim();
  if (initial.username !== current.username) update.user_name = current.username.trim().toLowerCase();
  if (initial.bio !== current.bio) update.bio = current.bio.trim();
  if (initial.muteMessages !== current.muteMessages) update.mute_messages = current.muteMessages;
  if (initial.privateProfile !== current.privateProfile) update.is_private = current.privateProfile;
  return update;
};
