import { z } from "zod";

const userSchema = z.object({
  user_id: z.number(),
  full_name: z.string().nullable().optional(),
  user_name: z.string().nullable().optional(),
  profile_pic: z.string().nullable().optional(),
});

const messageSchema = z.object({
  message: z.string().nullable().optional(),
  message_content: z.string().nullable().optional(),
  message_type: z.string().nullable().optional(),
  createdAt: z.string().nullable().optional(),
}).passthrough();

const chatSchema = z.object({
  chat_id: z.number(),
  chat_type: z.string(),
  chat_name: z.string().nullable().optional(),
  group_profile: z.string().nullable().optional(),
  unseen_count: z.number().optional(),
  is_personal_chat: z.boolean().optional(),
  participants: z.array(z.object({ is_pinned: z.boolean().optional(), force_unread: z.boolean().optional() })).optional(),
  Messages: z.array(messageSchema).optional(),
}).passthrough();

export const chatListSchema = z.object({
  pagination: z.object({ current_page: z.number(), total_pages: z.number(), total_records: z.number() }).nullable(),
  Chats: z.array(z.object({ Records: z.array(chatSchema), PeerUserData: userSchema })),
  message: z.string().optional(),
});

export type ChatList = z.infer<typeof chatListSchema>;
export type ChatListItem = ChatList["Chats"][number];
