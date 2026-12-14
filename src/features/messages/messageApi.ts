import { z } from "zod";
import { httpClient } from "../../api/httpClient";

const sendResponseSchema = z.object({ status: z.boolean(), message: z.string() });
const startDirectChatResponseSchema = sendResponseSchema.extend({ data: z.object({ chat_id: z.number() }).passthrough() });

const ensureSendSucceeded = <T extends { status: boolean; message: string }>(response: T) => {
  if (!response.status) throw new Error(response.message);
  return response;
};

export const sendTextMessage = async (chatId: number, chatType: string, text: string, replyTo?: number) => {
  const response = await httpClient.post("/chat/send-message", { chat_id: chatId, chat_type: chatType, message_type: "text", message_content: text, ...(replyTo ? { reply_to: replyTo } : {}) });
  return ensureSendSucceeded(sendResponseSchema.parse(response.data));
};

export type MediaMessageType = "image" | "video" | "voice" | "doc";

export const mediaMessageTypeFor = (file: File): MediaMessageType => {
  if (file.type.startsWith("image/")) return "image";
  if (file.type.startsWith("video/")) return "video";
  if (file.type.startsWith("audio/")) return "voice";
  return "doc";
};

export const sendMediaMessage = async (chatId: number, chatType: string, file: File, replyTo?: number) => {
  const body = new FormData();
  body.set("chat_id", String(chatId));
  body.set("chat_type", chatType);
  body.set("message_type", mediaMessageTypeFor(file));
  body.append("files", file);
  if (replyTo) body.set("reply_to", String(replyTo));
  const response = await httpClient.post("/chat/send-message", body, { headers: { "Content-Type": undefined } });
  return ensureSendSucceeded(sendResponseSchema.parse(response.data));
};

export const forwardMessage = async (fromChatId: number, toChatId: number, messageId: number) => {
  const response = await httpClient.post("/chat/forward-message", { from_chat_id: fromChatId, to_chat_id: toChatId, message_id: messageId });
  return ensureSendSucceeded(sendResponseSchema.parse(response.data));
};

export const toggleStarMessage = async (messageId: number) => {
  const response = sendResponseSchema.parse((await httpClient.post("/chat/star-unstar-message", { message_id: messageId })).data);
  if (!response.status) throw new Error(response.message);
  return response;
};

export const togglePinMessage = async (messageId: number) => {
  const response = sendResponseSchema.parse((await httpClient.post("/chat/pin-unpin-message", { message_id: messageId, pin_lifetime: 0 })).data);
  if (!response.status) throw new Error(response.message);
  return response;
};

export const sendLocationMessage = async (chatId: number, chatType: string, location: string) => {
  const response = await httpClient.post("/chat/send-message", { chat_id: chatId, chat_type: chatType, message_type: "location", message_content: location });
  return ensureSendSucceeded(sendResponseSchema.parse(response.data));
};

export const startDirectChat = async (userId: number, text: string) => {
  const response = await httpClient.post("/chat/send-message", { user_id: userId, message_type: "text", message_content: text });
  return ensureSendSucceeded(startDirectChatResponseSchema.parse(response.data)).data;
};
