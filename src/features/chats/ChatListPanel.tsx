import { Archive, Camera, LoaderCircle, MessageCircleMore, MoreHorizontal, Pin, RefreshCw, Search, TestTube2, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Avatar } from "../../components/Avatar";
import type { ChatListItem } from "./chatContracts";
import { filterChatList, getChatRecord, getChatTitle, getLastMessage, isImagePreview, type ChatListFilter } from "./chatListSelectors";
import type { ChatListScope } from "./useChatList";

type ChatListPanelProps = { chats: ChatListItem[]; scope: ChatListScope; canLoadMore: boolean; isConnected: boolean; isLoading: boolean; isUpdating: boolean; preferenceError?: string; selectedChatId?: number; isDevelopmentPreview?: boolean; canPreviewInbox?: boolean; onSelect: (item: ChatListItem) => void; onScopeChange: (scope: ChatListScope) => void; onLoadMore: () => void; onRetry: () => void; onExitPreviewInbox: () => void; onOpenPreviewInbox: () => void; onArchive: (chatId: number) => void; onPreference: (chatId: number, action: "toggle_pin" | "mark_unread" | "mark_read") => void };

export const ChatListPanel = ({ chats, scope, canLoadMore, isConnected, isLoading, isUpdating, preferenceError, selectedChatId, isDevelopmentPreview, canPreviewInbox, onSelect, onScopeChange, onLoadMore, onRetry, onExitPreviewInbox, onOpenPreviewInbox, onArchive, onPreference }: ChatListPanelProps) => {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<ChatListFilter>("all");
  const [openMenuChatId, setOpenMenuChatId] = useState<number>();
  const visibleChats = useMemo(() => filterChatList(chats, filter, search), [chats, filter, search]);
  const setScope = (nextScope: ChatListScope) => { setFilter("all"); setSearch(""); onScopeChange(nextScope); };
  const clearFilters = () => { setFilter("all"); setSearch(""); };

  return (
    <section className="chat-list-panel" aria-label="Chats">
      <header className="chat-list-header">
        <div><p className="eyebrow">Zee Chat</p><h1>{scope === "archived" ? "Archived" : "Messages"}</h1></div>
        <span className={`connection-dot ${isConnected ? "connection-dot--live" : ""}`} title={isConnected ? "Connected" : "Reconnecting"} />
      </header>
      {isDevelopmentPreview ? <div className="development-inbox-banner"><TestTube2 size={15} /><span>Preview inbox — no data is saved</span><button onClick={onExitPreviewInbox} aria-label="Exit preview inbox"><X size={15} /></button></div> : null}
      {!isConnected && !isLoading && !isDevelopmentPreview ? <div className="connection-retry"><span>Reconnecting to chats…</span><button onClick={onRetry}><RefreshCw size={14} /> Retry</button></div> : null}
      <label className="search-box"><Search size={18} /><span className="sr-only">Search chats</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search chats" /></label>
      <nav className="chat-filters" aria-label="Chat filters"><button className={filter === "all" ? "is-active" : ""} onClick={() => setFilter("all")}>All</button><button className={filter === "unread" ? "is-active" : ""} onClick={() => setFilter("unread")}>Unread</button><button className={filter === "groups" ? "is-active" : ""} onClick={() => setFilter("groups")}>Groups</button><button className={scope === "archived" ? "is-active" : ""} aria-label={scope === "archived" ? "Show active chats" : "Show archived chats"} onClick={() => setScope(scope === "archived" ? "active" : "archived")}><Archive size={17} /></button></nav>
      {preferenceError ? <p className="list-error" role="alert">{preferenceError}</p> : null}
      <div className="conversation-list" aria-busy={isLoading}>
        {visibleChats.map((item) => {
          const chat = getChatRecord(item);
          const title = getChatTitle(item);
          const isMenuOpen = openMenuChatId === chat.chat_id;
          const isSelected = selectedChatId === chat.chat_id;
          const isUnread = Boolean(chat.unseen_count);
          return <article className={`conversation-row ${isSelected ? "conversation-row--selected" : ""} ${isUnread ? "conversation-row--unread" : ""}`} key={chat.chat_id} onContextMenu={(event) => { event.preventDefault(); setOpenMenuChatId(chat.chat_id); }}>
            <Avatar name={title} source={chat.group_profile || item.PeerUserData.profile_pic} />
            <button className={`conversation-row__main ${isSelected ? "is-selected" : ""}`} onClick={() => onSelect(item)}><span className="conversation-row__content"><span className="conversation-row__top"><strong>{title}</strong>{chat.participants?.[0]?.is_pinned ? <Pin size={14} aria-label="Pinned" /> : null}</span><span className="conversation-row__preview">{isImagePreview(item) ? <Camera size={15} aria-hidden="true" /> : null}{getLastMessage(item)}</span></span></button>
            {isUnread ? <span className="unread-badge" aria-label={`${chat.unseen_count} unread messages`}>{Math.min(chat.unseen_count ?? 0, 99)}{(chat.unseen_count ?? 0) > 99 ? "+" : ""}</span> : null}
            {!isDevelopmentPreview ? <div className="conversation-actions"><button className="icon-button" aria-label={`Actions for ${title}`} aria-expanded={isMenuOpen} onClick={() => setOpenMenuChatId(isMenuOpen ? undefined : chat.chat_id)}><MoreHorizontal size={18} /></button>{isMenuOpen ? <div className="context-menu" role="menu"><button disabled={isUpdating} onClick={() => { onPreference(chat.chat_id, "toggle_pin"); setOpenMenuChatId(undefined); }}>{chat.participants?.[0]?.is_pinned ? "Unpin chat" : "Pin chat"}</button><button disabled={isUpdating} onClick={() => { onPreference(chat.chat_id, chat.unseen_count ? "mark_read" : "mark_unread"); setOpenMenuChatId(undefined); }}>{chat.unseen_count ? "Mark as read" : "Mark as unread"}</button><button disabled={isUpdating} onClick={() => { onArchive(chat.chat_id); setOpenMenuChatId(undefined); }}>{scope === "archived" ? "Unarchive chat" : "Archive chat"}</button></div> : null}</div> : null}
          </article>;
        })}
        {!visibleChats.length && isLoading ? <div className="chat-list-loading" role="status"><LoaderCircle className="spin" size={24} /><span>Loading conversations…</span></div> : null}
        {!visibleChats.length && !isLoading ? <div className="empty-list"><MessageCircleMore size={32} /><p>{search ? "No chats match your search." : scope === "archived" ? "No archived conversations." : "No conversations yet."}</p>{search || filter !== "all" ? <button onClick={clearFilters}>Clear filters</button> : null}{canPreviewInbox && !search && filter === "all" && scope === "active" ? <button className="preview-inbox-button" onClick={onOpenPreviewInbox}><TestTube2 size={15} /> Preview test inbox</button> : null}</div> : null}
        {canLoadMore ? <button className="load-more" disabled={isUpdating || isLoading} onClick={onLoadMore}>{isLoading ? <><LoaderCircle className="spin" size={16} /> Loading chats</> : "Load more chats"}</button> : null}
      </div>
    </section>
  );
};
