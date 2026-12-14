import { z } from "zod";
import { httpClient } from "../../api/httpClient";

const responseSchema = z.object({ status: z.boolean(), message: z.string(), data: z.object({ chat_id: z.number(), chat_type: z.string() }).passthrough().nullable() });

export const createGroup = async (name: string, description: string, participantIds: number[]) => {
  const response = responseSchema.parse((await httpClient.post("/chat/create-group", { group_name: name, group_description: description, participants: participantIds })).data);
  if (!response.status) throw new Error(response.message);
  return response;
};

const memberSchema = z.object({ user_id: z.number(), is_admin: z.boolean().optional(), User: z.object({ user_id: z.number(), full_name: z.string().nullable().optional(), user_name: z.string().nullable().optional(), profile_pic: z.string().nullable().optional(), country_code: z.string().nullable().optional(), mobile_num: z.union([z.string(), z.number()]).transform(String).nullable().optional(), country: z.string().nullable().optional(), user_type: z.string().nullable().optional() }).optional() }).passthrough();
const membersResponseSchema = z.object({ status: z.boolean(), data: z.object({ Records: z.array(memberSchema) }) });
const actionResponseSchema = z.object({ status: z.boolean(), message: z.string() });

export type GroupMember = z.infer<typeof memberSchema>;

export const getGroupMembers = async (chatId: number) => membersResponseSchema.parse((await httpClient.post("/chat/group-members", { chat_id: chatId })).data).data.Records;
export const addGroupMembers = async (chatId: number, userIds: number[]) => actionResponseSchema.parse((await httpClient.post("/chat/add-member", { chat_id: chatId, user_id: userIds })).data);
export const removeGroupMember = async (chatId: number, userId: number) => actionResponseSchema.parse((await httpClient.post("/chat/remove-member", { chat_id: chatId, user_id: userId, delete_chat: false })).data);
export const updateGroupAdmin = async (chatId: number, userId: number) => actionResponseSchema.parse((await httpClient.post("/chat/create-group-admin", { chat_id: chatId, admin_user_id: userId })).data);
