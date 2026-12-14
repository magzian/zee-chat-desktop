import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Bell, LoaderCircle, LockKeyhole, Save, ShieldCheck, UserRound, Volume2 } from "lucide-react";
import { Avatar } from "../../components/Avatar";
import { useSessionStore } from "../authentication/sessionStore";
import { notificationPermission, requestBrowserNotifications } from "../notifications/browserNotifications";
import { changedProfileFields, profileDraftFromUser, type ProfileDraft } from "./profileDraft";
import { updateProfile } from "./profileApi";

export const ProfilePanel = () => {
  const user = useSessionStore((state) => state.user);
  const setSession = useSessionStore((state) => state.setSession);
  const [initialDraft, setInitialDraft] = useState<ProfileDraft>(() => profileDraftFromUser(user));
  const [draft, setDraft] = useState<ProfileDraft>(() => profileDraftFromUser(user));
  const [permission, setPermission] = useState<NotificationPermission>(() => notificationPermission());
  const changes = changedProfileFields(initialDraft, draft);
  const hasChanges = Object.keys(changes).length > 0;

  useEffect(() => {
    const nextDraft = profileDraftFromUser(user);
    setInitialDraft(nextDraft);
    setDraft(nextDraft);
  }, [user]);

  const update = useMutation({
    mutationFn: () => updateProfile(changes),
    onSuccess: (profile) => {
      const nextDraft = profileDraftFromUser({ ...user, ...profile });
      setInitialDraft(nextDraft);
      setDraft(nextDraft);
      if (user) setSession(useSessionStore.getState().token || "", { ...user, ...profile });
    },
  });

  const displayName = draft.fullName || user?.full_name || user?.user_name || "Your profile";
  return <section className="workspace-panel profile-panel">
    <header><UserRound size={22} /><div><p className="eyebrow">Account</p><h2>Profile & settings</h2><p>Control how you appear on Zee Chat and how alerts reach you.</p></div></header>
    <div className="profile-layout">
      <aside className="profile-identity-card"><Avatar name={displayName} source={user?.profile_pic} size="medium" /><div><strong>{displayName}</strong><span>{draft.username ? `@${draft.username}` : "Choose a username"}</span></div><p>{draft.bio || "Add a short bio so your contacts can recognise you."}</p><small>Profile photo uploads will appear here once the account media route is available.</small></aside>
      <form className="profile-settings-form" onSubmit={(event) => { event.preventDefault(); if (hasChanges) update.mutate(); }}>
        <section><div className="settings-section__heading"><UserRound size={18} /><div><h3>Public profile</h3><p>These details identify you in chats and groups.</p></div></div><label>Name<input value={draft.fullName} onChange={(event) => setDraft((current) => ({ ...current, fullName: event.target.value }))} placeholder="Your display name" /></label><label>Username<input value={draft.username} onChange={(event) => setDraft((current) => ({ ...current, username: event.target.value.toLowerCase() }))} placeholder="your_username" pattern="[a-z0-9_]+" /><small>Lowercase letters, numbers, and underscores only.</small></label><label>Bio<textarea value={draft.bio} onChange={(event) => setDraft((current) => ({ ...current, bio: event.target.value }))} placeholder="A short introduction" rows={3} /></label></section>
        <section><div className="settings-section__heading"><Volume2 size={18} /><div><h3>Alerts</h3><p>Choose how messages interrupt your day.</p></div></div><label className="settings-toggle"><span><strong>Mute message alerts</strong><small>Keep conversations quiet on this account.</small></span><input type="checkbox" checked={draft.muteMessages} onChange={(event) => setDraft((current) => ({ ...current, muteMessages: event.target.checked }))} /></label><div className="notification-setting"><Bell size={18} /><span><strong>Browser notifications</strong><small>{permission === "granted" ? "Enabled for this browser" : permission === "denied" ? "Blocked by your browser" : "Not enabled yet"}</small></span>{permission === "default" ? <button type="button" onClick={async () => setPermission(await requestBrowserNotifications())}>Enable</button> : <ShieldCheck size={19} aria-label={permission === "granted" ? "Enabled" : "Blocked"} />}</div></section>
        <section><div className="settings-section__heading"><LockKeyhole size={18} /><div><h3>Privacy</h3><p>Control how discoverable your profile is.</p></div></div><label className="settings-toggle"><span><strong>Private profile</strong><small>Limit profile details visible to people outside your conversations.</small></span><input type="checkbox" checked={draft.privateProfile} onChange={(event) => setDraft((current) => ({ ...current, privateProfile: event.target.checked }))} /></label></section>
        {update.error ? <p className="form-error">{update.error.message || "Changes could not be saved."}</p> : null}{update.isSuccess && !hasChanges ? <p className="form-success">Changes saved to your account.</p> : null}<footer><button className="primary-button" disabled={update.isPending || !hasChanges}>{update.isPending ? <LoaderCircle className="spin" size={17} /> : <><Save size={17} /> {hasChanges ? "Save changes" : "Changes saved"}</>}</button><p>Only changed settings are sent to your account.</p></footer>
      </form>
    </div>
  </section>;
};
