import { Bookmark, CirclePlay, ContactRound, LogOut, MessageCircle, Settings, UserRound, UsersRound } from "lucide-react";
import { lazy, Suspense, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { ChatListPanel } from "../features/chats/ChatListPanel";
import { useChatList, type ChatListScope } from "../features/chats/useChatList";
import { updateChatListPreference, type ChatPreferenceAction } from "../features/chats/chatListPreferences";
import { disconnectChatSocket, emitSocketEvent } from "../realtime/chatSocket";
import { endSession } from "../features/authentication/authenticationApi";
import { useSessionStore } from "../features/authentication/sessionStore";
import type { ChatListItem } from "../features/chats/chatContracts";
import { getChatRecord, getChatTitle } from "../features/chats/chatListSelectors";
import type { Contact } from "../features/contacts/contactsApi";
import type { SavedMessage } from "../features/messages/savedMessagesApi";
import { EmptyConversationPanel } from "../features/messages/EmptyConversationPanel";

const ConversationPanel = lazy(() => import("../features/messages/ConversationPanel").then(({ ConversationPanel: Panel }) => ({ default: Panel })));
const ContactsPanel = lazy(() => import("../features/contacts/ContactsPanel").then(({ ContactsPanel: Panel }) => ({ default: Panel })));
const CreateGroupPanel = lazy(() => import("../features/groups/CreateGroupPanel").then(({ CreateGroupPanel: Panel }) => ({ default: Panel })));
const ProfilePanel = lazy(() => import("../features/profile/ProfilePanel").then(({ ProfilePanel: Panel }) => ({ default: Panel })));
const StatusPanel = lazy(() => import("../features/status/StatusPanel").then(({ StatusPanel: Panel }) => ({ default: Panel })));
const SavedMessagesPanel = lazy(() => import("../features/messages/SavedMessagesPanel").then(({ SavedMessagesPanel: Panel }) => ({ default: Panel })));
const DevelopmentConversationPreview = import.meta.env.DEV
  ? lazy(() => import("../features/messages/DevelopmentConversationPreview").then(({ DevelopmentConversationPreview: Preview }) => ({ default: Preview })))
  : null;

const WorkspaceLoading = () => <section className="workspace-loading" role="status" aria-live="polite">Loading workspace…</section>;

export const DesktopShell = () => {
  const token = useSessionStore((state) => state.token);
  const user = useSessionStore((state) => state.user);
  const clearSession = useSessionStore((state) => state.clearSession);
  const [scope, setScope] = useState<ChatListScope>("active");
  const [selectedChat, setSelectedChat] = useState<ChatListItem>();
  const [showDevelopmentPreview, setShowDevelopmentPreview] = useState(false);
  const [developmentInbox, setDevelopmentInbox] = useState<ChatListItem[]>();
  const [workspace, setWorkspace] = useState<"chat" | "contacts" | "group" | "profile" | "saved" | "status">("chat");
  const chatList = useChatList(token, scope);
  const preference = useMutation({ mutationFn: ({ chatId, action }: { chatId: number; action: ChatPreferenceAction }) => updateChatListPreference(chatId, action), onSuccess: chatList.refresh });
  const logout = async () => { try { await endSession(); } finally { disconnectChatSocket(); const { clearFirebaseMediaSession } = await import("../features/media/firebaseStorage"); await clearFirebaseMediaSession(); clearSession(); } };
  const archiveChat = (chatId: number) => emitSocketEvent("archive_chat", { chat_id: chatId });
  const nextPage = (chatList.data.pagination?.current_page ?? 1) + 1;
  const canLoadMore = (chatList.data.pagination?.current_page ?? 1) < (chatList.data.pagination?.total_pages ?? 1);
  const preferenceError = isAxiosError<{ message?: string }>(preference.error) ? preference.error.response?.data?.message : undefined;
  const selectedRecord = selectedChat ? getChatRecord(selectedChat) : undefined;
  const visibleChats = developmentInbox ?? chatList.data.Chats;
  const showChat = () => { setShowDevelopmentPreview(false); setDevelopmentInbox(undefined); setSelectedChat(undefined); setWorkspace("chat"); };
  const openDevelopmentInbox = async () => {
    if (!import.meta.env.DEV) return;
    const { developmentChatFixtures } = await import("../features/chats/developmentChatFixtures");
    setSelectedChat(undefined);
    setShowDevelopmentPreview(false);
    setDevelopmentInbox(developmentChatFixtures);
  };
  const closeDevelopmentPreview = () => { setShowDevelopmentPreview(false); if (developmentInbox) setSelectedChat(undefined); };
  const openContactChat = (contact: Contact, chatId: number) => {
    const existingChat = visibleChats.find((chat) => getChatRecord(chat).chat_id === chatId);
    setDevelopmentInbox(undefined);
    setShowDevelopmentPreview(false);
    setSelectedChat(existingChat || { Records: [{ chat_id: chatId, chat_type: "private", Messages: [] }], PeerUserData: { user_id: contact.user_id, full_name: contact.name || null, user_name: contact.user_name, profile_pic: contact.profile_pic } });
    setWorkspace("chat");
    chatList.refresh();
  };
  const openSavedChat = (message: SavedMessage) => {
    const chat = chatList.data.Chats.find((item) => getChatRecord(item).chat_id === message.chat_id);
    setDevelopmentInbox(undefined);
    if (chat) { setSelectedChat(chat); showChat(); return; }
    setSelectedChat({ Records: [{ chat_id: message.chat_id, chat_type: message.Chat?.chat_type || "private", chat_name: message.Chat?.group_name || null, Messages: [] }], PeerUserData: { user_id: message.peer_user?.user_id ?? 0, full_name: message.peer_user?.full_name, user_name: message.peer_user?.user_name, profile_pic: message.peer_user?.profile_pic } });
    showChat();
  };
  const selectChat = (chat: ChatListItem) => {
    if (developmentInbox) {
      setSelectedChat(chat);
      setShowDevelopmentPreview(true);
      setWorkspace("chat");
      return;
    }
    const chatRecord = getChatRecord(chat);
    if (chatRecord.unseen_count) preference.mutate({ chatId: chatRecord.chat_id, action: "mark_read" });
    setSelectedChat(chat);
    setShowDevelopmentPreview(false);
    setWorkspace("chat");
  };
  const content = <Suspense fallback={<WorkspaceLoading />}>{workspace === "contacts" ? <ContactsPanel onOpenChat={openContactChat} /> : workspace === "group" ? <CreateGroupPanel onCreated={() => { chatList.refresh(); setWorkspace("chat"); }} onBrowseContacts={() => setWorkspace("contacts")} /> : workspace === "profile" ? <ProfilePanel /> : workspace === "saved" ? <SavedMessagesPanel onOpenChat={openSavedChat} /> : workspace === "status" ? <StatusPanel /> : showDevelopmentPreview && DevelopmentConversationPreview ? <DevelopmentConversationPreview title={selectedChat ? getChatTitle(selectedChat) : undefined} onClose={closeDevelopmentPreview} /> : selectedChat && selectedRecord ? <ConversationPanel chatId={selectedRecord.chat_id} chatType={selectedRecord.chat_type} title={getChatTitle(selectedChat)} avatar={selectedRecord.group_profile || selectedChat.PeerUserData.profile_pic} peerUserId={selectedChat.PeerUserData.user_id} currentUserId={user?.user_id ?? 0} forwardTargets={chatList.data.Chats} isPersonalChat={selectedRecord.is_personal_chat} onChatChanged={chatList.refresh} onBack={() => setSelectedChat(undefined)} /> : <EmptyConversationPanel canPreview={import.meta.env.DEV} userName={user?.full_name || user?.user_name || "Signed in"} onBrowseContacts={() => setWorkspace("contacts")} onCreateGroup={() => setWorkspace("group")} onOpenPreview={() => setShowDevelopmentPreview(true)} />}</Suspense>;
  return <main className={`desktop-shell desktop-shell--${workspace} ${workspace === "chat" && (selectedRecord || showDevelopmentPreview) ? "desktop-shell--conversation-open" : ""}`}><a className="skip-link" href="#workspace-content">Skip to workspace content</a><aside className="navigation-rail"><div className="rail-logo"><MessageCircle size={22} /></div><button className={`rail-button ${workspace === "chat" ? "rail-button--active" : ""}`} aria-label="Messages" onClick={showChat}><MessageCircle size={21} /></button><button className={`rail-button ${workspace === "saved" ? "rail-button--active" : ""}`} aria-label="Saved messages" onClick={() => setWorkspace("saved")}><Bookmark size={21} /></button><button className={`rail-button ${workspace === "status" ? "rail-button--active" : ""}`} aria-label="Statuses" onClick={() => setWorkspace("status")}><CirclePlay size={21} /></button><button className={`rail-button ${workspace === "contacts" ? "rail-button--active" : ""}`} aria-label="Contacts" onClick={() => setWorkspace("contacts")}><ContactRound size={21} /></button><button className={`rail-button ${workspace === "group" ? "rail-button--active" : ""}`} aria-label="Create group" onClick={() => setWorkspace("group")}><UsersRound size={21} /></button><button className={`rail-button ${workspace === "profile" ? "rail-button--active" : ""}`} aria-label="Profile and settings" onClick={() => setWorkspace("profile")}><UserRound size={21} /></button><button className="rail-button" aria-label="Settings" onClick={() => setWorkspace("profile")}><Settings size={21} /></button><div className="rail-bottom"><button className="rail-button" aria-label="Sign out" onClick={logout}><LogOut size={21} /></button></div></aside><ChatListPanel chats={visibleChats} scope={scope} canLoadMore={developmentInbox ? false : canLoadMore} isConnected={chatList.isConnected} isLoading={developmentInbox ? false : chatList.isWaitingForList} isUpdating={preference.isPending} preferenceError={preferenceError} selectedChatId={workspace === "chat" ? selectedRecord?.chat_id : undefined} isDevelopmentPreview={Boolean(developmentInbox)} canPreviewInbox={import.meta.env.DEV} onSelect={selectChat} onScopeChange={(nextScope) => { setDevelopmentInbox(undefined); setScope(nextScope); }} onLoadMore={() => chatList.loadMore(nextPage)} onRetry={chatList.refresh} onExitPreviewInbox={() => { setDevelopmentInbox(undefined); setSelectedChat(undefined); }} onOpenPreviewInbox={() => { void openDevelopmentInbox(); }} onArchive={archiveChat} onPreference={(chatId, action) => preference.mutate({ chatId, action })} /><div id="workspace-content" tabIndex={-1}>{content}</div></main>;
};
