import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { LoaderCircle, Search, UserPlus, UsersRound, X } from "lucide-react";
import { Avatar } from "../../components/Avatar";
import { getContacts, type Contact } from "../contacts/contactsApi";
import { createGroup } from "./groupApi";

type CreateGroupPanelProps = { onCreated: () => void; onBrowseContacts: () => void };

const contactName = (contact: Contact) => contact.name || contact.user_name || "Contact";

export const CreateGroupPanel = ({ onCreated, onBrowseContacts }: CreateGroupPanelProps) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selected, setSelected] = useState<number[]>([]);
  const [search, setSearch] = useState("");
  const contacts = useQuery({ queryKey: ["contacts"], queryFn: getContacts });
  const create = useMutation({ mutationFn: () => createGroup(name.trim(), description.trim(), selected), onSuccess: () => { setName(""); setDescription(""); setSelected([]); onCreated(); } });
  const toggle = (id: number) => setSelected((ids) => ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]);
  const visibleContacts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return contacts.data ?? [];
    return (contacts.data ?? []).filter((contact) => `${contactName(contact)} ${contact.user_name ?? ""}`.toLocaleLowerCase().includes(query));
  }, [contacts.data, search]);
  const selectedContacts = (contacts.data ?? []).filter((contact) => selected.includes(contact.user_id));

  return <section className="workspace-panel group-creation-panel">
    <header><UsersRound size={22} /><div><p className="eyebrow">New conversation</p><h2>Create a group</h2><p>Choose a name, then add the people who should be part of it.</p></div></header>
    <form className="group-form" onSubmit={(event) => { event.preventDefault(); if (name.trim() && selected.length) create.mutate(); }}>
      <label>Group name <input value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Weekend plans" required /></label>
      <label>Description <small>Optional</small><textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What is this group for?" rows={2} /></label>
      <div className="group-members-field"><p className="field-label">Members <span>{selected.length} selected</span></p><p>Select at least one contact to create the group.</p>
        {selectedContacts.length ? <div className="selected-members">{selectedContacts.map((contact) => <button type="button" key={contact.user_id} onClick={() => toggle(contact.user_id)}>{contactName(contact)} <X size={13} /></button>)}</div> : null}
        {contacts.isLoading ? <p className="panel-state"><LoaderCircle className="spin" size={16} /> Loading contacts</p> : null}
        {contacts.isError ? <p className="panel-state panel-state--error">Contacts could not be loaded.</p> : null}
        {!contacts.isLoading && !contacts.isError && !contacts.data?.length ? <div className="group-members-empty"><UserPlus size={21} /><strong>Add contacts first</strong><span>You need registered contacts before you can create a group.</span><button type="button" onClick={onBrowseContacts}>Go to contacts</button></div> : null}
        {contacts.data?.length ? <><label className="member-search"><Search size={17} /><span className="sr-only">Search group members</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search contacts to add" /></label><div className="member-picker">{visibleContacts.map((contact) => <label className={selected.includes(contact.user_id) ? "is-selected" : ""} key={contact.user_id}><input type="checkbox" checked={selected.includes(contact.user_id)} onChange={() => toggle(contact.user_id)} /><Avatar name={contactName(contact)} source={contact.profile_pic} size="small" /><span><strong>{contactName(contact)}</strong><small>{contact.user_name ? `@${contact.user_name}` : "Registered contact"}</small></span></label>)}{!visibleContacts.length ? <p className="member-picker__empty">No contacts match “{search}”.</p> : null}</div></> : null}
      </div>
      {create.error ? <p className="form-error">{create.error.message || "The group could not be created. Please try again."}</p> : null}
      <button className="primary-button" disabled={create.isPending || !name.trim() || !selected.length}>{create.isPending ? <LoaderCircle className="spin" size={17} /> : <><UsersRound size={17} /> Create group</>}</button>
    </form>
  </section>;
};
