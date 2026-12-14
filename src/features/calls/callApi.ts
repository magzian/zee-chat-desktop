import { z } from "zod";
import { httpClient } from "../../api/httpClient";

const callResponseSchema = z.object({ success: z.boolean(), call: z.object({ call_id: z.number(), room_id: z.string().nullable().optional() }).passthrough() });
export const startCall = async (chatId: number, callType: "audio" | "video") => callResponseSchema.parse((await httpClient.post("/call/make-call", { chat_id: chatId, call_type: callType })).data);
