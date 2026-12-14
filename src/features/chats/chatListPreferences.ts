import { z } from "zod";
import { httpClient } from "../../api/httpClient";

export type ChatPreferenceAction = "toggle_pin" | "mark_unread" | "mark_read";

const preferenceResponseSchema = z.object({
  status: z.boolean(),
  message: z.string(),
  data: z.object({ chat_id: z.number(), is_pinned: z.boolean(), force_unread: z.boolean(), max_pinned_chats: z.number() }).nullable(),
});

export const updateChatListPreference = async (chatId: number, action: ChatPreferenceAction) => {
  const response = await httpClient.post("/chat/chat-list-preference", { chat_id: chatId, action });
  const result = preferenceResponseSchema.parse(response.data);
  if (!result.status) throw new Error(result.message);
  return result;
};
