import { z } from "zod";

export const messageSchema = z.object({
  message_id: z.number(),
  chat_id: z.number(),
  sender_id: z.number(),
  message_type: z.string(),
  message_content: z.string(),
  message_thumbnail: z.string().optional(),
  voice_duration: z.string().nullable().optional(),
  message_seen_status: z.string().optional(),
  starred: z.boolean().optional(),
  pinned: z.boolean().optional(),
  pin_lifetime: z.number().nullable().optional(),
  pinned_till: z.string().nullable().optional(),
  reply_to: z.number().optional(),
  createdAt: z.string(),
  updatedAt: z.string().optional(),
}).passthrough();

const paginationSchema = z.object({ current_page: z.number(), total_pages: z.number(), total_records: z.number() }).nullable().optional();

const messageListPayloadSchema = z.object({ Records: z.array(messageSchema), Pagination: paginationSchema, pagination: paginationSchema });

export const messageListSchema = z.object({ message_list: messageListPayloadSchema }).or(messageListPayloadSchema);

export type Message = z.infer<typeof messageSchema>;
export type MessageList = { messages: Message[]; currentPage: number; totalPages: number };

export const parseMessageList = (payload: unknown): MessageList | null => {
  const result = messageListSchema.safeParse(payload);
  if (!result.success) return null;
  const list = "message_list" in result.data ? result.data.message_list : result.data;
  const pagination = list.Pagination ?? list.pagination;
  return { messages: list.Records, currentPage: pagination?.current_page ?? 1, totalPages: pagination?.total_pages ?? 1 };
};

export const parsePinnedMessages = (payload: unknown): Message[] => {
  const records = (payload as { pinned_messages?: { Records?: unknown[] } })?.pinned_messages?.Records;
  if (!records) return [];
  return records.flatMap((record) => {
    const parsed = messageSchema.safeParse(record);
    return parsed.success ? [parsed.data] : [];
  });
};
