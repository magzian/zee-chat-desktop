import { z } from "zod";
import { httpClient } from "../../api/httpClient";

const responseSchema = z.object({ status: z.boolean(), message: z.string() });

export const clearChatHistory = async (chatId: number) => {
  const response = responseSchema.parse((await httpClient.post("/chat/clear-chat", { chat_id: chatId, delete_chat: false })).data);
  if (!response.status) throw new Error(response.message);
  return response;
};
