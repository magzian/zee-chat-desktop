import { LoaderCircle, MessageCircle, Search, Upload, UserPlus, Users, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Avatar } from "../../components/Avatar";
import { startDirectChat } from "../messages/messageApi";
import { ContactImportForm } from "./ContactImportForm";
import { getContacts, type Contact } from "./contactsApi";

type ContactsPanelProps = { onOpenChat: (contact: Contact, chatId: number) => void };

export const ContactsPanel = ({ onOpenChat }: ContactsPanelProps) => {
  const contacts = useQuery({ queryKey: ["contacts"], queryFn: getContacts });
  const [startingContact, setStartingContact] = useState<Contact>();
  const [openingMessage, setOpeningMessage] = useState("");
  const [showImport, setShowImport] = useState(false);
  const [search, setSearch] = useState("");
  const startChat = useMutation({ mutationFn: () => startDirectChat(startingContact!.user_id, openingMessage.trim()), onSuccess: ({ chat_id }) => { if (startingContact) onOpenChat(startingContact, chat_id); setStartingContact(undefined); setOpeningMessage(""); } });
  const contactName = (contact: Contact) => contact.name || contact.user_name || "Contact";
  const cancelStart = () => { setStartingContact(undefined); setOpeningMessage(""); };
  const visibleContacts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return contacts.data ?? [];
    return (contacts.data ?? []).filter((contact) => `${contactName(contact)} ${contact.user_name ?? ""}`.toLocaleLowerCase().includes(query));
  }, [contacts.data, search]);

  return <section className="workspace-panel contacts-panel">
    <header><Users size={22} /><div><p className="eyebrow">People</p><h2>Contacts</h2><p>Find people already using Zee Chat, then start a private conversation.</p></div><button className="contact-import-button" type="button" onClick={() => setShowImport(true)}><Upload size={16} /> Import contacts</button></header>
    {startingContact ? <form className="direct-message-form" onSubmit={(event) => { event.preventDefault(); if (openingMessage.trim()) startChat.mutate(); }}><header><div><p className="eyebrow">New private chat</p><strong>Message {contactName(startingContact)}</strong><small>Your first message starts the conversation.</small></div><button type="button" aria-label="Cancel new conversation" onClick={cancelStart}><X size={18} /></button></header><textarea value={openingMessage} onChange={(event) => setOpeningMessage(event.target.value)} placeholder="Write the first message" rows={3} autoFocus /><div><button className="primary-button" disabled={!openingMessage.trim() || startChat.isPending} type="submit">{startChat.isPending ? <LoaderCircle className="spin" size={17} /> : <><MessageCircle size={17} /> Start conversation</>}</button><button className="text-button" type="button" onClick={cancelStart}>Cancel</button></div>{startChat.isError ? <p className="form-error">The conversation could not be started. Please try again.</p> : null}</form> : null}
    {contacts.isLoading ? <p className="panel-state"><LoaderCircle className="spin" size={18} /> Loading contacts</p> : null}
    {contacts.isError ? <p className="panel-state panel-state--error">Contacts could not be loaded. Check your connection and try again.</p> : null}
    {!contacts.isLoading && !contacts.isError && contacts.data?.length ? <><label className="contact-search"><Search size={18} /><span className="sr-only">Search contacts</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search contacts" /></label><p className="contacts-count">{visibleContacts.length} {visibleContacts.length === 1 ? "contact" : "contacts"}</p><div className="contact-list">{visibleContacts.map((contact) => <div className="contact-row" key={contact.user_id}><Avatar name={contactName(contact)} source={contact.profile_pic} size="small" /><span><strong>{contactName(contact)}</strong><small>{contact.chat_id ? "Existing conversation" : "Ready to message"}</small></span><button className="contact-action" type="button" onClick={() => { if (contact.chat_id) onOpenChat(contact, contact.chat_id); else setStartingContact(contact); }}>{contact.chat_id ? "Open" : "Message"}</button></div>)}</div>{!visibleContacts.length ? <p className="panel-note">No contacts match “{search}”. Try another name or import contacts.</p> : null}</> : null}
    {!contacts.isLoading && !contacts.isError && !contacts.data?.length ? <div className="contacts-empty"><div><UserPlus size={24} /></div><h3>Bring your people into Zee Chat</h3><p>Import a list of contacts to find the people who are already registered.</p><button className="primary-button" type="button" onClick={() => setShowImport(true)}><Upload size={17} /> Import contacts</button></div> : null}
    {showImport ? <ContactImportForm onClose={() => setShowImport(false)} /> : null}
  </section>;
};
