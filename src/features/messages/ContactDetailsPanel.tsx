import { Check, Copy, LoaderCircle, Phone, UserRound, X } from "lucide-react";
import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Avatar } from "../../components/Avatar";
import { useOverlayKeyboardDismissal } from "../../components/useOverlayKeyboardDismissal";
import { getGroupMembers } from "../groups/groupApi";

type ContactDetailsPanelProps = { chatId: number; peerUserId: number; title: string; avatar?: string | null; isPersonalChat?: boolean; onClose: () => void };

const phoneNumber = (countryCode?: string | null, mobileNumber?: string | null) => {
  if (!mobileNumber) return undefined;
  if (!countryCode || mobileNumber.startsWith(countryCode)) return mobileNumber;
  return `${countryCode}${mobileNumber}`;
};

export const ContactDetailsPanel = ({ chatId, peerUserId, title, avatar, isPersonalChat, onClose }: ContactDetailsPanelProps) => {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [copied, setCopied] = useState(false);
  useOverlayKeyboardDismissal(onClose, closeButtonRef);
  const members = useQuery({ queryKey: ["group-members", chatId], queryFn: () => getGroupMembers(chatId) });
  const member = members.data?.find((candidate) => candidate.user_id === peerUserId);
  const profile = member?.User;
  const name = profile?.full_name || profile?.user_name || title;
  const number = phoneNumber(profile?.country_code, profile?.mobile_num);
  const copyNumber = async () => {
    if (!number) return;
    try {
      await navigator.clipboard.writeText(number);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1_800);
    } catch {
      // Some browsers deny clipboard access outside a secure, user-initiated context.
    }
  };

  return <aside className="contact-details-panel" aria-label={isPersonalChat ? "Your profile details" : `Profile details for ${title}`}>
    <header><div><p className="eyebrow">{isPersonalChat ? "Your account" : "Contact"}</p><strong>{isPersonalChat ? "Your profile details" : "Contact details"}</strong></div><button ref={closeButtonRef} type="button" aria-label="Close contact details" onClick={onClose}><X size={19} /></button></header>
    <div className="contact-details-panel__identity"><Avatar name={name} source={profile?.profile_pic || avatar} size="medium" /><strong>{name}</strong>{profile?.user_name ? <span>@{profile.user_name}</span> : null}</div>
    {members.isLoading ? <p className="panel-state"><LoaderCircle className="spin" size={17} /> Loading profile details</p> : null}
    {members.isError ? <p className="form-error">Profile details could not be loaded.</p> : null}
    {!members.isLoading && !members.isError ? <section className="contact-details-panel__information"><div><Phone size={18} /><span><small>Phone number</small><strong>{number || "Not available"}</strong></span>{number ? <button type="button" onClick={() => { void copyNumber(); }} aria-label="Copy phone number">{copied ? <Check size={17} /> : <Copy size={17} />}</button> : null}</div><div><UserRound size={18} /><span><small>Account</small><strong>{profile?.user_type || "Zee Chat user"}</strong></span></div></section> : null}
    <p className="contact-details-panel__note">Only details shared by this chat participant are shown here.</p>
  </aside>;
};
