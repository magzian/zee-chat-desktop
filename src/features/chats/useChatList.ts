import { useCallback, useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { connectChatSocket, disconnectChatSocket, emitSocketEvent } from "../../realtime/chatSocket";
import { chatListSchema, type ChatList } from "./chatContracts";

const chatListKey = ["chat-list"] as const;

export type ChatListScope = "active" | "archived";

export const useChatList = (token: string | null, scope: ChatListScope) => {
  const queryClient = useQueryClient();
  const isDevelopmentPreviewSession = token?.startsWith("local-preview-") ?? false;
  const [isConnected, setIsConnected] = useState(false);
  const [isWaitingForList, setIsWaitingForList] = useState(Boolean(token));
  const requestedPage = useRef(1);
  const scopeRef = useRef(scope);
  scopeRef.current = scope;

  const refresh = useCallback(() => {
    if (isDevelopmentPreviewSession) return;
    requestedPage.current = 1;
    setIsWaitingForList(true);
    emitSocketEvent(scope === "archived" ? "archived_chat_list" : "chat_list", { page: 1, pageSize: 50 });
  }, [isDevelopmentPreviewSession, scope]);

  const loadMore = useCallback((page: number) => {
    if (isDevelopmentPreviewSession) return;
    requestedPage.current = page;
    setIsWaitingForList(true);
    emitSocketEvent(scope === "archived" ? "archived_chat_list" : "chat_list", { page, pageSize: 50 });
  }, [isDevelopmentPreviewSession, scope]);

  useEffect(() => {
    if (!token) return undefined;
    if (isDevelopmentPreviewSession) {
      setIsConnected(true);
      setIsWaitingForList(false);
      return undefined;
    }
    const socket = connectChatSocket(token);
    const requestList = () => {
      setIsConnected(true);
      setIsWaitingForList(true);
      requestedPage.current = 1;
      socket.emit(scopeRef.current === "archived" ? "archived_chat_list" : "chat_list", { page: 1, pageSize: 50 });
    };
    const markDisconnected = () => { setIsConnected(false); setIsWaitingForList(false); };
    const receiveList = (payload: unknown) => {
      const result = chatListSchema.safeParse(payload);
      if (!result.success) return;
      setIsWaitingForList(false);
      queryClient.setQueryData(chatListKey, (current: ChatList | undefined) => {
        if (requestedPage.current === 1) return result.data;
        const previous = current?.Chats ?? [];
        const ids = new Set(previous.map((item) => item.Records[0]?.chat_id));
        return { ...result.data, Chats: [...previous, ...result.data.Chats.filter((item) => !ids.has(item.Records[0]?.chat_id))] };
      });
    };
    socket.on("connect", requestList);
    socket.on("chat_list", receiveList);
    socket.on("archived_chat_list", receiveList);
    socket.on("archive_chat", requestList);
    socket.on("disconnect", markDisconnected);
    socket.on("connect_error", markDisconnected);
    return () => {
      socket.off("connect", requestList);
      socket.off("chat_list", receiveList);
      socket.off("archived_chat_list", receiveList);
      socket.off("archive_chat", requestList);
      socket.off("disconnect", markDisconnected);
      socket.off("connect_error", markDisconnected);
      setIsConnected(false);
      disconnectChatSocket();
    };
  }, [isDevelopmentPreviewSession, queryClient, token]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const query = useQuery<ChatList>({
    queryKey: chatListKey,
    queryFn: () => Promise.reject(new Error("Chat list is delivered over the authenticated socket.")),
    enabled: false,
    initialData: { Chats: [], pagination: null },
  });

  return { ...query, refresh, loadMore, isConnected, isWaitingForList };
};
