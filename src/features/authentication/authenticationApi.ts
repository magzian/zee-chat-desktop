import { z } from "zod";
import { httpClient } from "../../api/httpClient";

const responseSchema = z.object({
  status: z.boolean(),
  data: z.unknown(),
  message: z.string(),
  toast: z.boolean(),
});

const authenticatedUserSchema = z.object({
  user_id: z.number(),
  full_name: z.string().nullable().optional(),
  user_name: z.string().nullable().optional(),
  profile_pic: z.string().nullable().optional(),
  bio: z.string().nullable().optional(),
  mute_messages: z.boolean().optional(),
  is_private: z.boolean().optional(),
});

const verificationSchema = responseSchema.extend({
  data: z.object({ token: z.string(), user: authenticatedUserSchema }),
});

export type AuthenticatedUser = z.infer<typeof authenticatedUserSchema>;

export const requestPhoneOtp = async (input: {
  countryCode: string;
  mobileNumber: string;
  countryShortName: string;
  country: string;
}) => {
  const response = await httpClient.post("/users/signup", {
    country_code: input.countryCode,
    mobile_num: input.mobileNumber,
    country_short_name: input.countryShortName,
    country: input.country,
    login_type: "phone",
    platform: "web",
  });
  return responseSchema.parse(response.data);
};

export const verifyPhoneOtp = async (input: { countryCode: string; mobileNumber: string; otp: string }) => {
  const response = await httpClient.post("/users/verfyOtp", {
    country_code: input.countryCode,
    mobile_num: input.mobileNumber,
    otp: input.otp,
    login_type: "phone",
  });
  return verificationSchema.parse(response.data);
};

export const endSession = async () => httpClient.post("/users/logout");
