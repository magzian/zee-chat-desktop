import { z } from "zod";
import { httpClient } from "../../api/httpClient";
import { messageSchema, type Message } from "./messageContracts";

const savedMessageSchema = messageSchema.extend({
  Chat: z.object({ chat_id: z.number(), chat_type: z.string(), group_name: z.string().nullable().optional() }).optional(),
  peer_user: z.object({ user_id: z.number().optional(), full_name: z.string().nullable().optional(), user_name: z.string().nullable().optional(), profile_pic: z.string().nullable().optional() }).optional(),
});

const responseSchema = z.object({
  status: z.boolean(),
  message: z.string(),
  data: z.object({ Records: z.array(savedMessageSchema) }),
});

export type SavedMessage = Message & z.infer<typeof savedMessageSchema>;

export const getSavedMessages = async () => {
  const response = responseSchema.parse((await httpClient.post("/chat/starred-messages", {})).data);
  if (!response.status) throw new Error(response.message);
  return response.data.Records;
};
