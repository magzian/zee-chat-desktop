import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Bookmark, FileText, Image, LoaderCircle, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { formatMessageDate, formatMessageTime } from "./messageSelectors";
import { getSavedMessages, type SavedMessage } from "./savedMessagesApi";

type SavedMessagesPanelProps = { onOpenChat: (message: SavedMessage) => void };

const savedMessageTitle = (message: SavedMessage) => message.Chat?.group_name || message.peer_user?.full_name || message.peer_user?.user_name || `Chat #${message.chat_id}`;
const savedMessageKind = (message: SavedMessage) => message.message_type === "text" ? "Message" : message.message_type === "doc" ? "Document" : message.message_type === "image" || message.message_type === "gif" ? "Photo" : message.message_type === "video" ? "Video" : message.message_type;
const savedMessageContent = (message: SavedMessage) => message.message_content || `Shared ${savedMessageKind(message).toLocaleLowerCase()}`;

export const SavedMessagesPanel = ({ onOpenChat }: SavedMessagesPanelProps) => {
  const messages = useQuery({ queryKey: ["saved-messages"], queryFn: getSavedMessages });
  const [search, setSearch] = useState("");
  const visibleMessages = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return messages.data ?? [];
    return (messages.data ?? []).filter((message) => `${savedMessageTitle(message)} ${savedMessageContent(message)}`.toLocaleLowerCase().includes(query));
  }, [messages.data, search]);
  return <section className="workspace-panel saved-messages-panel">
    <header><Bookmark size={22} /><div><p className="eyebrow">Your library</p><h2>Saved messages</h2><p>Keep important messages and attachments close across every conversation.</p></div></header>
    {messages.isLoading ? <p className="panel-state"><LoaderCircle className="spin" size={18} /> Loading saved messages</p> : null}{messages.isError ? <p className="form-error">{messages.error.message || "Saved messages could not be loaded."}</p> : null}
    {!messages.isLoading && !messages.isError && messages.data?.length ? <><label className="saved-search"><Search size={18} /><span className="sr-only">Search saved messages</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search saved messages" /></label><p className="saved-count">{visibleMessages.length} {visibleMessages.length === 1 ? "saved item" : "saved items"}</p><div className="saved-message-list">{visibleMessages.map((message) => <button type="button" key={message.message_id} className="saved-message" onClick={() => onOpenChat(message)}>{message.message_type === "doc" ? <FileText size={19} /> : message.message_type === "text" ? <Bookmark size={18} /> : <Image size={19} />}<span><small className="saved-message__chat">{savedMessageTitle(message)}</small><strong>{savedMessageContent(message)}</strong><em>{savedMessageKind(message)} · {formatMessageDate(message.createdAt)} · {formatMessageTime(message.createdAt)}</em></span><ArrowUpRight size={17} /></button>)}</div>{!visibleMessages.length ? <p className="panel-note">No saved messages match “{search}”.</p> : null}</> : null}
    {!messages.isLoading && !messages.isError && !messages.data?.length ? <div className="saved-empty"><Bookmark size={27} /><h3>Save the messages you need later</h3><p>Use a message’s actions menu in any conversation, then find it here whenever you need it.</p></div> : null}
  </section>;
};
