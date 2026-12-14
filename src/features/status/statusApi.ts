import { z } from "zod";
import { httpClient } from "../../api/httpClient";

const storySchema = z.object({ story_id: z.number(), user_id: z.number(), media: z.string(), caption: z.string().nullable().optional(), story_type: z.string(), createdAt: z.string() });
const ownerSchema = z.object({ user_id: z.number(), full_name: z.string().nullable().optional(), user_name: z.string().nullable().optional(), profile_pic: z.string().nullable().optional(), stories: z.array(storySchema).optional() });
const storiesSchema = z.object({ status: z.boolean(), data: z.object({ my_stories: z.array(storySchema), recent_stories: z.array(ownerSchema), viewed_stories: z.array(ownerSchema) }) });
export type Story = z.infer<typeof storySchema>;
export type StoryOwner = z.infer<typeof ownerSchema>;
export const getStories = async () => storiesSchema.parse((await httpClient.get("/story/get-stories")).data).data;
export const viewStory = async (storyId: number) => httpClient.put("/story/view-story", { story_id: storyId });
