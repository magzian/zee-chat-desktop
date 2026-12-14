import { z } from "zod";
import { httpClient } from "../../api/httpClient";
import { messageSchema, type Message } from "./messageContracts";

const responseSchema = z.object({
  status: z.boolean(),
  message: z.string(),
  data: z.object({ Records: z.array(messageSchema) }),
});

export const searchConversationMessages = async (chatId: number, searchText: string): Promise<Message[]> => {
  const response = responseSchema.parse((await httpClient.post("/chat/search-message", { chat_id: chatId, search_text: searchText, page: 1, pageSize: 40 })).data);
  if (!response.status) throw new Error(response.message);
  return response.data.Records;
};
