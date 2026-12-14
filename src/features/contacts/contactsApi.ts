import { z } from "zod";
import { httpClient } from "../../api/httpClient";

const contactSchema = z.object({ user_id: z.number(), name: z.string().optional(), user_name: z.string().nullable().optional(), profile_pic: z.string().nullable().optional(), chat_id: z.number().nullable().optional() });
const responseSchema = z.object({ status: z.boolean(), data: z.array(contactSchema) });
const syncResultSchema = z.object({ number: z.union([z.string(), z.number()]), status: z.string(), is_registered: z.boolean() });
const syncResponseSchema = z.object({ status: z.boolean(), message: z.string(), data: z.object({ added_results: z.array(syncResultSchema), updated_results: z.array(syncResultSchema), total_contacts: z.number() }) });
export type Contact = z.infer<typeof contactSchema>;
export type ContactImport = { name: string; number: string; country_code?: string };

export const getContacts = async () => responseSchema.parse((await httpClient.get("/contacts/get-contacts")).data).data;

export const syncContacts = async (contacts: ContactImport[]) => {
  const response = syncResponseSchema.parse((await httpClient.post("/contacts/sync-contacts", { added_contacts: contacts, updated_contacts: [], deleted_contacts: [] })).data);
  if (!response.status) throw new Error(response.message);
  return response.data;
};
