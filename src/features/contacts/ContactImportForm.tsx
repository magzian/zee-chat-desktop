import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LoaderCircle, Upload, X } from "lucide-react";
import { parseContactImport } from "./contactImport";
import { syncContacts } from "./contactsApi";

export const ContactImportForm = ({ onClose }: { onClose: () => void }) => {
  const queryClient = useQueryClient();
  const [source, setSource] = useState("");
  const contacts = parseContactImport(source);
  const sync = useMutation({ mutationFn: () => syncContacts(contacts), onSuccess: () => { void queryClient.invalidateQueries({ queryKey: ["contacts"] }); } });
  const results = sync.data ? [...sync.data.added_results, ...sync.data.updated_results] : [];
  const registered = results.filter((result) => result.is_registered).length;

  return <form className="contact-import-form" onSubmit={(event) => { event.preventDefault(); if (contacts.length) sync.mutate(); }}><header><div><strong>Import contacts</strong><small>One per line: Name, phone number</small></div><button type="button" aria-label="Close contact import" onClick={onClose}><X size={18} /></button></header><textarea value={source} onChange={(event) => setSource(event.target.value)} placeholder={"Amina, +254700123456\nSam, 0712456789"} rows={6} autoFocus /><p className="panel-note">{contacts.length} valid {contacts.length === 1 ? "contact" : "contacts"} ready to sync. Only registered Zee Chat users are added.</p>{sync.error ? <p className="form-error">{sync.error.message || "Contacts could not be synced."}</p> : null}{sync.data ? <p className="form-success">Synced {registered} registered {registered === 1 ? "contact" : "contacts"}. {sync.data.total_contacts} total saved.</p> : null}<div><button className="primary-button" type="submit" disabled={!contacts.length || sync.isPending}>{sync.isPending ? <LoaderCircle className="spin" size={17} /> : <><Upload size={17} /> Sync contacts</>}</button><button className="text-button" type="button" onClick={onClose}>Done</button></div></form>;
};
