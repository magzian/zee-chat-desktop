import { AlertCircle, ArrowLeft, Check, CheckCheck, CheckSquare, ChevronDown, Download, Forward, Image, LoaderCircle, MapPin, MoreHorizontal, Pin, Search, Trash2, UserRound, UsersRound, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Avatar } from "../../components/Avatar";
import { sendLocationMessage, sendMediaMessage, sendTextMessage } from "./messageApi";
import { formatMessageDate, formatMessageTime } from "./messageSelectors";
import { useConversation } from "./useConversation";
import { MessageComposer } from "./MessageComposer";
import { MessageActions } from "./MessageActions";
import { forwardMessage } from "./messageApi";
import type { ChatListItem } from "../chats/chatContracts";
import { getChatRecord, getChatTitle } from "../chats/chatListSelectors";
import { MediaMessage } from "../media/MediaMessage";
import { MediaGallery } from "../media/MediaGallery";
import { downloadMedia, mediaFilename } from "../media/mediaDownload";
import { CallControls } from "../calls/CallControls";
import { GroupMembersPanel } from "../groups/GroupMembersPanel";
import { MessageSearchPanel } from "./MessageSearchPanel";
import { clearChatHistory } from "../chats/chatManagementApi";
import { messageConnectionCopy } from "./messageConnectionStatus";
import { ContactDetailsPanel } from "./ContactDetailsPanel";

type ConversationPanelProps = { chatId: number; chatType: string; title: string; avatar?: string | null; peerUserId: number; currentUserId: number; forwardTargets: ChatListItem[]; isPersonalChat?: boolean; onChatChanged: () => void; onBack: () => void };

const getSendErrorMessage = (error: unknown) => {
  const responseData = typeof error === "object" && error !== null && "response" in error
    ? (error as { response?: { data?: { message?: unknown } } }).response?.data
    : undefined;
  if (typeof responseData?.message === "string") return responseData.message;
  return error instanceof Error ? error.message : "Message could not be sent. Please try again.";
};

export const ConversationPanel = ({ chatId, chatType, title, avatar, peerUserId, currentUserId, forwardTargets, isPersonalChat, onChatChanged, onBack }: ConversationPanelProps) => {
  const conversation = useConversation(chatId);
  const connection = messageConnectionCopy(conversation.connectionState);
  const canSendMessages = conversation.connectionState === "connected";
  const [replyTo, setReplyTo] = useState<number>();
  const [forwarding, setForwarding] = useState<number[]>();
  const [selectedMessageIds, setSelectedMessageIds] = useState<number[]>([]);
  const [showGallery, setShowGallery] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showMembers, setShowMembers] = useState(false);
  const [showContactDetails, setShowContactDetails] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [sharingLocation, setSharingLocation] = useState(false);
  const [location, setLocation] = useState("");
  const [scrollTargetId, setScrollTargetId] = useState<number>();
  const [failedText, setFailedText] = useState<string>();
  const [mediaDownloadError, setMediaDownloadError] = useState<string>();
  const messageHistoryRef = useRef<HTMLDivElement>(null);
  const shouldOpenAtLatest = useRef(true);
  const refreshedReadStateForChat = useRef<number | undefined>(undefined);
  const send = useMutation({ mutationFn: ({ text, replyTo: replyMessageId }: { text: string; replyTo?: number }) => sendTextMessage(chatId, chatType, text, replyMessageId) });
  const sendAttachment = useMutation({ mutationFn: ({ file, replyTo: replyMessageId }: { file: File; replyTo?: number }) => sendMediaMessage(chatId, chatType, file, replyMessageId) });
  const clear = useMutation({ mutationFn: () => clearChatHistory(chatId), onSuccess: () => { conversation.clearLocally(); onChatChanged(); } });
  const sendText = async (text: string) => {
    try {
      await send.mutateAsync({ text, replyTo });
      setFailedText(undefined);
      setReplyTo(undefined);
    } catch (error) {
      setFailedText(text);
      throw error;
    }
  };
  const confirmClear = () => { if (window.confirm(`Clear your message history with ${title}? This does not remove messages for anyone else.`)) clear.mutate(); };
  const selectedMessages = conversation.messages.filter((message) => selectedMessageIds.includes(message.message_id));
  const selectedMedia = selectedMessages.filter((message) => ["image", "gif", "video", "voice", "audio", "doc"].includes(message.message_type));
  const isSelectingMessages = selectedMessageIds.length > 0;
  const selectMessage = (messageId: number) => setSelectedMessageIds((messageIds) => messageIds.includes(messageId) ? messageIds : [...messageIds, messageId]);
  const toggleSelectedMessage = (messageId: number) => setSelectedMessageIds((messageIds) => messageIds.includes(messageId) ? messageIds.filter((id) => id !== messageId) : [...messageIds, messageId]);
  const deleteSelectedMessages = () => {
    if (!selectedMessageIds.length || !window.confirm(`Delete ${selectedMessageIds.length} selected message${selectedMessageIds.length === 1 ? "" : "s"} for you?`)) return;
    selectedMessageIds.forEach(conversation.deleteForMe);
    setSelectedMessageIds([]);
  };
  const downloadSelectedMedia = async () => {
    const downloads = selectedMedia.map((message) => downloadMedia(message.message_content, mediaFilename(message.message_content, `zee-chat-${message.message_id}`), message.message_id));
    const results = await Promise.allSettled(downloads);
    setMediaDownloadError(results.some((result) => result.status === "rejected") ? "One or more media files could not be downloaded. Please try again." : undefined);
  };
  useEffect(() => { shouldOpenAtLatest.current = true; setSelectedMessageIds([]); setForwarding(undefined); }, [chatId]);
  useEffect(() => {
    if (!conversation.messages.length || refreshedReadStateForChat.current === chatId) return;
    refreshedReadStateForChat.current = chatId;
    onChatChanged();
  }, [chatId, conversation.messages.length, onChatChanged]);
  useEffect(() => {
    if (!conversation.messages.length || !shouldOpenAtLatest.current) return;
    const frame = requestAnimationFrame(() => {
      const history = messageHistoryRef.current;
      if (history) history.scrollTop = history.scrollHeight;
      shouldOpenAtLatest.current = false;
    });
    return () => cancelAnimationFrame(frame);
  }, [conversation.messages.length]);
  useEffect(() => {
    if (!scrollTargetId) return;
    const frame = requestAnimationFrame(() => {
      const target = messageHistoryRef.current?.querySelector<HTMLElement>(`[data-message-id="${scrollTargetId}"]`);
      if (target) target.scrollIntoView({ block: "center", behavior: "smooth" });
      setScrollTargetId(undefined);
    });
    return () => cancelAnimationFrame(frame);
  }, [conversation.messages, scrollTargetId]);
  let lastDate = "";
  return <section className="conversation-panel" aria-label={`Conversation with ${title}`}>
    <header className="conversation-header"><button className="conversation-back-button" aria-label="Back to chats" onClick={onBack}><ArrowLeft size={20} /></button>{chatType === "group" ? <><Avatar name={title} source={avatar} size="small" /><div className="conversation-heading"><strong>{title}</strong><span>{conversation.isTyping ? "typing…" : "Group conversation"}</span></div></> : <button className="conversation-profile-trigger" type="button" onClick={() => setShowContactDetails(true)} aria-label={isPersonalChat ? "View your profile details" : `View profile details for ${title}`}><Avatar name={title} source={avatar} size="small" /><span className="conversation-heading"><strong>{title}</strong><span>{conversation.isTyping ? "typing…" : isPersonalChat ? "Private notes, just for you" : "Private conversation"}</span></span></button>}<span className={`conversation-connection conversation-connection--${conversation.connectionState}`} aria-label={connection.label}>{connection.label}</span>{isSelectingMessages ? <div className="message-selection-toolbar" role="toolbar" aria-label="Selected message actions"><strong>{selectedMessageIds.length} selected</strong><button className="header-action" type="button" aria-label="Select all loaded messages" onClick={() => setSelectedMessageIds(conversation.messages.map((message) => message.message_id))}><CheckSquare size={19} /></button>{selectedMedia.length ? <button className="header-action" type="button" aria-label={`Download ${selectedMedia.length} selected media file${selectedMedia.length === 1 ? "" : "s"}`} onClick={downloadSelectedMedia}><Download size={19} /></button> : null}<button className="header-action" type="button" aria-label="Forward selected messages" onClick={() => setForwarding(selectedMessageIds)}><Forward size={19} /></button><button className="header-action header-action--danger" type="button" aria-label="Delete selected messages for me" onClick={deleteSelectedMessages}><Trash2 size={19} /></button><button className="header-action" type="button" aria-label="Cancel message selection" onClick={() => setSelectedMessageIds([])}><X size={19} /></button></div> : <><CallControls chatId={chatId} />{chatType === "group" ? <button className="header-action" aria-label="Manage group members" onClick={() => setShowMembers(!showMembers)}><UsersRound size={19} /></button> : null}<button className="header-action" aria-label="Search messages" onClick={() => setShowSearch(!showSearch)}><Search size={19} /></button><button className="header-action" aria-label="View chat media" onClick={() => setShowGallery(!showGallery)}><Image size={19} /></button><div className="conversation-options"><button className="header-action" aria-label="More conversation options" aria-expanded={showOptions} onClick={() => setShowOptions(!showOptions)}><MoreHorizontal size={20} /></button>{showOptions ? <div className="conversation-options__menu" role="menu">{chatType !== "group" ? <button type="button" onClick={() => { setShowOptions(false); setShowContactDetails(true); }}><UserRound size={16} /> View contact</button> : null}<button className="danger" disabled={clear.isPending} onClick={() => { setShowOptions(false); confirmClear(); }}>{clear.isPending ? <LoaderCircle className="spin" size={16} /> : <Trash2 size={16} />} Clear chat history</button></div> : null}</div></>}</header>
    {conversation.pinnedMessages.length ? <section className="pinned-message-bar" aria-label="Pinned messages"><Pin size={16} /><div><strong>{conversation.pinnedMessages.length === 1 ? "Pinned message" : `${conversation.pinnedMessages.length} pinned messages`}</strong><span>{conversation.pinnedMessages.at(-1)?.message_content}</span></div></section> : null}
    <div className="message-history" ref={messageHistoryRef}><div className="message-feed">
      {conversation.hasMore ? <button className="load-older" onClick={conversation.loadMore}>Load older messages <ChevronDown size={16} /></button> : null}
      {conversation.messages.map((message) => {
        const date = formatMessageDate(message.createdAt);
        const showDate = date !== lastDate;
        lastDate = date;
        const own = message.sender_id === currentUserId;
        const selected = selectedMessageIds.includes(message.message_id);
        return <div key={message.message_id} data-message-id={message.message_id}>{showDate ? <p className="message-date">{date}</p> : null}<div className={`message-bubble ${own ? "message-bubble--own" : ""} ${selected ? "message-bubble--selected" : ""}`}>{isSelectingMessages ? <button className="message-selection-toggle" type="button" aria-label={`${selected ? "Deselect" : "Select"} message`} aria-pressed={selected} onClick={() => toggleSelectedMessage(message.message_id)}>{selected ? <Check size={15} /> : null}</button> : <MessageActions message={message} isOwn={own} onReply={() => setReplyTo(message.message_id)} onForward={() => setForwarding([message.message_id])} onSelect={() => selectMessage(message.message_id)} onToggleStar={() => { void conversation.toggleStar(message.message_id, Boolean(message.starred)); }} onTogglePin={() => { void conversation.togglePin(message.message_id, Boolean(message.pinned)); }} onDeleteForMe={() => conversation.deleteForMe(message.message_id)} onDeleteForEveryone={() => conversation.deleteForEveryone(message.message_id)} />}{message.pinned ? <Pin className="message-pin" size={13} aria-label="Pinned message" /> : null}{message.message_type === "text" ? <p>{message.message_content}</p> : <MediaMessage message={message} />}<span>{formatMessageTime(message.createdAt)}{own ? <CheckCheck size={14} aria-label={message.message_seen_status === "seen" ? "Seen" : "Sent"} /> : null}</span></div></div>;
      })}
      {!conversation.messages.length ? <p className="conversation-empty-state">No messages yet. Say hello.</p> : null}
    </div></div>
    {send.error ? <div className="delivery-notice" role="alert"><AlertCircle size={17} /><span><strong>Message not sent</strong>{getSendErrorMessage(send.error)}</span>{failedText ? <button type="button" onClick={() => { void sendText(failedText); }}>Retry</button> : null}<button type="button" aria-label="Dismiss send error" onClick={() => { setFailedText(undefined); send.reset(); }}>Dismiss</button></div> : null}
    {mediaDownloadError ? <p className="composer-error" role="alert">{mediaDownloadError}</p> : null}
    {sendAttachment.error ? <div className="delivery-notice" role="alert"><AlertCircle size={17} /><span><strong>Attachment not sent</strong>{getSendErrorMessage(sendAttachment.error)}</span><button type="button" aria-label="Dismiss attachment error" onClick={() => sendAttachment.reset()}>Dismiss</button></div> : null}{conversation.starError ? <p className="composer-error" role="alert">{conversation.starError}</p> : null}{conversation.pinError ? <p className="composer-error" role="alert">{conversation.pinError}</p> : null}{clear.error ? <p className="composer-error" role="alert">{clear.error.message || "Chat history could not be cleared."}</p> : null}
    {forwarding ? <div className="forward-picker"><strong>Forward {forwarding.length} message{forwarding.length === 1 ? "" : "s"} to</strong>{forwardTargets.filter((target) => getChatRecord(target).chat_id !== chatId).map((target) => <button key={getChatRecord(target).chat_id} onClick={async () => { await Promise.all(forwarding.map((messageId) => forwardMessage(chatId, getChatRecord(target).chat_id, messageId))); setForwarding(undefined); setSelectedMessageIds([]); }}>{getChatTitle(target)}</button>)}<button onClick={() => setForwarding(undefined)}>Cancel</button></div> : null}
    {sharingLocation ? <form className="location-picker" onSubmit={async (event) => { event.preventDefault(); if (!location.trim()) return; await sendLocationMessage(chatId, chatType, location.trim()); setLocation(""); setSharingLocation(false); }}><MapPin size={17} /><input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Latitude, longitude" autoFocus /><button type="submit">Send</button><button type="button" onClick={() => setSharingLocation(false)}>Cancel</button></form> : null}
    {!canSendMessages ? <p className={`composer-connection-notice composer-connection-notice--${conversation.connectionState}`} role="status"><LoaderCircle className={conversation.connectionState === "reconnecting" ? "spin" : ""} size={15} /><span><strong>{connection.label}</strong> — {connection.detail}</span></p> : null}
    <MessageComposer key={chatId} disabled={send.isPending || sendAttachment.isPending || !canSendMessages} replyPreview={replyTo ? conversation.messages.find((message) => message.message_id === replyTo)?.message_content : undefined} onCancelReply={() => setReplyTo(undefined)} onShareLocation={() => setSharingLocation(true)} onTyping={conversation.emitTyping} onSend={sendText} onSendAttachment={async (file) => { await sendAttachment.mutateAsync({ file, replyTo }); setReplyTo(undefined); }} />
    {send.isPending || sendAttachment.isPending ? <span className="sending-status"><LoaderCircle className="spin" size={15} /> Sending</span> : null}
    {showGallery ? <MediaGallery chatId={chatId} onClose={() => setShowGallery(false)} /> : null}
    {showSearch ? <MessageSearchPanel chatId={chatId} onClose={() => setShowSearch(false)} onSelectMessage={(message) => { setShowSearch(false); setScrollTargetId(message.message_id); }} /> : null}
    {showMembers ? <GroupMembersPanel chatId={chatId} currentUserId={currentUserId} onClose={() => setShowMembers(false)} /> : null}
    {showContactDetails ? <ContactDetailsPanel chatId={chatId} peerUserId={peerUserId} title={title} avatar={avatar} isPersonalChat={isPersonalChat} onClose={() => setShowContactDetails(false)} /> : null}
  </section>;
};
