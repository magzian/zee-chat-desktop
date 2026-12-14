import { z } from "zod";
import { httpClient } from "../../api/httpClient";

const profileSchema = z.object({
  user_id: z.number(),
  full_name: z.string().nullable().optional(),
  user_name: z.string().nullable().optional(),
  profile_pic: z.string().nullable().optional(),
  bio: z.string().nullable().optional(),
  mute_messages: z.boolean().optional(),
  is_private: z.boolean().optional(),
}).passthrough();
const responseSchema = z.object({ status: z.boolean(), message: z.string(), data: profileSchema });
export type Profile = z.infer<typeof profileSchema>;

export type ProfileUpdate = Partial<Pick<Profile, "full_name" | "user_name" | "bio" | "mute_messages" | "is_private">>;

export const updateProfile = async (profile: ProfileUpdate) => {
  const response = responseSchema.parse((await httpClient.post("/users/updateUser", profile)).data);
  if (!response.status) throw new Error(response.message);
  return response.data;
};
