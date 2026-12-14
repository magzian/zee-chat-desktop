import { useDeferredValue, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Clock3, FileText, Image, LoaderCircle, MessageCircle, Search, X } from "lucide-react";
import { formatMessageDate, formatMessageTime } from "./messageSelectors";
import { searchConversationMessages } from "./messageSearchApi";
import type { Message } from "./messageContracts";
import { useOverlayKeyboardDismissal } from "../../components/useOverlayKeyboardDismissal";

type MessageSearchPanelProps = { chatId: number; onClose: () => void; onSelectMessage: (message: Message) => void };

const messageTypeLabel = (message: Message) => {
  if (message.message_type === "text") return "Message";
  if (message.message_type === "image" || message.message_type === "gif") return "Photo";
  if (message.message_type === "video") return "Video";
  if (message.message_type === "doc") return "Document";
  return message.message_type;
};

const ResultIcon = ({ message }: { message: Message }) => message.message_type === "text" ? <MessageCircle size={16} /> : message.message_type === "doc" ? <FileText size={16} /> : <Image size={16} />;

export const MessageSearchPanel = ({ chatId, onClose, onSelectMessage }: MessageSearchPanelProps) => {
  const [searchText, setSearchText] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  useOverlayKeyboardDismissal(onClose, searchInputRef);
  const deferredSearch = useDeferredValue(searchText.trim());
  const results = useQuery({ queryKey: ["message-search", chatId, deferredSearch], queryFn: () => searchConversationMessages(chatId, deferredSearch), enabled: deferredSearch.length >= 2 });
  const hasQuery = searchText.trim().length > 0;

  return <aside className="message-search-panel" aria-label="Search conversation">
    <header><div><p className="eyebrow">Conversation</p><strong>Search messages</strong></div><button type="button" aria-label="Close message search" onClick={onClose}><X size={19} /></button></header>
    <label className="message-search-input"><Search size={17} /><input ref={searchInputRef} value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="Search this conversation" /></label>
    {!hasQuery ? <div className="search-panel-empty"><Search size={24} /><strong>Find something specific</strong><p>Search messages, shared files, and links in this conversation.</p></div> : null}
    {searchText.trim().length === 1 ? <p className="panel-note">Enter at least two characters to search.</p> : null}{results.isLoading ? <p className="panel-state"><LoaderCircle className="spin" size={17} /> Searching messages</p> : null}{results.isError ? <p className="form-error">{results.error.message || "Search could not be completed."}</p> : null}
    {results.data?.length ? <p className="search-result-count">{results.data.length} {results.data.length === 1 ? "result" : "results"}</p> : null}
    <div className="message-search-results">{results.data?.map((message) => <button type="button" key={message.message_id} onClick={() => onSelectMessage(message)}><ResultIcon message={message} /><span><small>{messageTypeLabel(message)}</small><strong>{message.message_content || "Shared attachment"}</strong><em><Clock3 size={12} /> {formatMessageDate(message.createdAt)} · {formatMessageTime(message.createdAt)}</em></span></button>)}</div>
    {hasQuery && deferredSearch.length >= 2 && !results.isLoading && !results.isError && !results.data?.length ? <div className="search-panel-empty"><MessageCircle size={24} /><strong>No matches</strong><p>Try a different word or a shorter part of the message.</p></div> : null}
  </aside>;
};
