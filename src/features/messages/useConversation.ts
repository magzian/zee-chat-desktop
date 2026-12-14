import { useCallback, useEffect, useRef, useState } from "react";
import type { Socket } from "socket.io-client";
import { getChatSocket, subscribeToChatSocket } from "../../realtime/chatSocket";
import { mergeMessages } from "./messageSelectors";
import { parseMessageList, parsePinnedMessages, type Message } from "./messageContracts";
import { togglePinMessage, toggleStarMessage } from "./messageApi";
import type { MessageConnectionState } from "./messageConnectionStatus";

export const useConversation = (chatId: number | undefined) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [starError, setStarError] = useState<string>();
  const [pinError, setPinError] = useState<string>();
  const [pinnedMessages, setPinnedMessages] = useState<Message[]>([]);
  const [connectionState, setConnectionState] = useState<MessageConnectionState>("reconnecting");
  const requestedPage = useRef(1);

  const requestMessages = useCallback((page: number) => {
    if (!chatId) return;
    requestedPage.current = page;
    getChatSocket()?.emit("message_list", { chat_id: chatId, page, pageSize: 40, pinned: true });
  }, [chatId]);

  const loadMore = useCallback(() => {
    if (currentPage >= totalPages) return;
    requestMessages(currentPage + 1);
  }, [currentPage, requestMessages, totalPages]);

  useEffect(() => {
    setMessages([]); setPinnedMessages([]); setCurrentPage(1); setTotalPages(1);
    if (!chatId) return undefined;
    const receiveHistory = (payload: unknown) => {
      const list = parseMessageList(payload);
      if (!list) return;
      setPinnedMessages(parsePinnedMessages(payload));
      setMessages((current) => requestedPage.current === 1 ? mergeMessages([], list.messages) : mergeMessages(current, list.messages));
      setCurrentPage(list.currentPage); setTotalPages(list.totalPages);
    };
    const receiveMessage = (payload: unknown) => {
      const record = (payload as { Records?: unknown[] })?.Records?.[0];
      const parsed = parseMessageList({ Records: record ? [record] : [] });
      if (!parsed?.messages[0] || parsed.messages[0].chat_id !== chatId) return;
      setMessages((current) => mergeMessages(current, parsed.messages));
    };
    const receiveTyping = (payload: { chat_id?: number; isTyping?: boolean }) => { if (payload.chat_id === chatId) setIsTyping(Boolean(payload.isTyping)); };
    const receiveReceipt = (payload: Message) => setMessages((current) => current.map((message) => message.message_id === payload.message_id ? { ...message, message_seen_status: payload.message_seen_status } : message));
    const receiveDeleteForEveryone = (payload: Message) => { if (payload.chat_id === chatId) setMessages((current) => current.map((message) => message.message_id === payload.message_id ? { ...message, ...payload } : message)); };
    const receiveStarUpdate = (payload: unknown) => {
      const record = (payload as { Records?: unknown[] })?.Records?.[0];
      const parsed = parseMessageList({ Records: record ? [record] : [] });
      if (!parsed?.messages[0] || parsed.messages[0].chat_id !== chatId) return;
      setMessages((current) => current.map((message) => message.message_id === parsed.messages[0].message_id ? { ...message, ...parsed.messages[0] } : message));
    };
    const receivePinUpdate = (payload: unknown) => {
      const record = (payload as { Records?: unknown[] })?.Records?.[0];
      const parsed = parseMessageList({ Records: record ? [record] : [] });
      if (!parsed?.messages[0] || parsed.messages[0].chat_id !== chatId) return;
      const changed = parsed.messages[0];
      setMessages((current) => current.map((message) => message.message_id === changed.message_id ? { ...message, ...changed } : message));
      setPinnedMessages((current) => changed.pinned ? [...current.filter((message) => message.message_id !== changed.message_id), changed] : current.filter((message) => message.message_id !== changed.message_id));
    };
    const detachListeners = (activeSocket: Socket) => {
      activeSocket.off("message_list", receiveHistory); activeSocket.off("receive", receiveMessage); activeSocket.off("typing", receiveTyping); activeSocket.off("real_time_message_seen", receiveReceipt); activeSocket.off("delete_for_everyone", receiveDeleteForEveryone); activeSocket.off("star_unstar_message", receiveStarUpdate); activeSocket.off("pinned_unpinned_message", receivePinUpdate);
      activeSocket.off("connect", markConnected); activeSocket.off("disconnect", markOffline); activeSocket.off("connect_error", markOffline); activeSocket.io.off("reconnect_attempt", markReconnecting); activeSocket.io.off("reconnect_failed", markOffline);
    };
    const markConnected = () => setConnectionState("connected");
    const markReconnecting = () => setConnectionState("reconnecting");
    const markOffline = () => setConnectionState("offline");
    let attachedSocket: Socket | undefined;
    const attachListeners = (nextSocket: Socket | undefined) => {
      if (!nextSocket) { markOffline(); return; }
      if (attachedSocket === nextSocket) return;
      if (attachedSocket) detachListeners(attachedSocket);
      attachedSocket = nextSocket;
      nextSocket.on("message_list", receiveHistory); nextSocket.on("receive", receiveMessage); nextSocket.on("typing", receiveTyping); nextSocket.on("real_time_message_seen", receiveReceipt); nextSocket.on("delete_for_everyone", receiveDeleteForEveryone); nextSocket.on("star_unstar_message", receiveStarUpdate); nextSocket.on("pinned_unpinned_message", receivePinUpdate);
      nextSocket.on("connect", markConnected); nextSocket.on("disconnect", markOffline); nextSocket.on("connect_error", markOffline); nextSocket.io.on("reconnect_attempt", markReconnecting); nextSocket.io.on("reconnect_failed", markOffline);
      if (nextSocket.connected) markConnected(); else markReconnecting();
      requestMessages(1);
    };
    const unsubscribe = subscribeToChatSocket(attachListeners);
    return () => { unsubscribe(); if (attachedSocket) detachListeners(attachedSocket); };
  }, [chatId, requestMessages]);

  const emitTyping = (isTypingNow: boolean) => { if (chatId) getChatSocket()?.emit("typing", { chat_id: chatId, isTyping: isTypingNow }); };
  const deleteForMe = (messageId: number) => { getChatSocket()?.emit("delete_for_me", { chat_id: chatId, message_id: messageId }); setMessages((current) => current.filter((message) => message.message_id !== messageId)); };
  const deleteForEveryone = (messageId: number) => getChatSocket()?.emit("delete_for_everyone", { chat_id: chatId, message_id: messageId });
  const clearLocally = () => { setMessages([]); setCurrentPage(1); setTotalPages(1); };
  const toggleStar = async (messageId: number, starred: boolean) => {
    setStarError(undefined);
    setMessages((current) => current.map((message) => message.message_id === messageId ? { ...message, starred: !starred } : message));
    try { await toggleStarMessage(messageId); } catch (error) { setMessages((current) => current.map((message) => message.message_id === messageId ? { ...message, starred } : message)); setStarError(error instanceof Error ? error.message : "Message could not be saved."); }
  };
  const togglePin = async (messageId: number, pinned: boolean) => {
    setPinError(undefined);
    setMessages((current) => current.map((message) => message.message_id === messageId ? { ...message, pinned: !pinned } : message));
    try { await togglePinMessage(messageId); } catch (error) { setMessages((current) => current.map((message) => message.message_id === messageId ? { ...message, pinned } : message)); setPinError(error instanceof Error ? error.message : "Message could not be pinned."); }
  };
  return { messages, pinnedMessages, isTyping, connectionState, hasMore: currentPage < totalPages, loadMore, emitTyping, deleteForMe, deleteForEveryone, clearLocally, toggleStar, togglePin, starError, pinError };
};
