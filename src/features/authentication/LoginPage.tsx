import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, MessageCircle } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { environment } from "../../api/environment";
import { requestPhoneOtp, type AuthenticatedUser, verifyPhoneOtp } from "./authenticationApi";
import { getPhoneCountry, phoneCountries } from "./phoneCountries";
import { useSessionStore } from "./sessionStore";

const phoneSchema = z.object({
  countryIsoCode: z.string().length(2, "Choose a country"),
  countryCode: z.string().regex(/^\+\d{1,4}$/, "Choose a country"),
  mobileNumber: z.string().min(5, "Enter a valid number"),
});
const otpSchema = phoneSchema.extend({ otp: z.string().length(6, "Enter the 6-digit code") });
type PhoneForm = z.infer<typeof phoneSchema>;
type OtpForm = z.infer<typeof otpSchema>;

const defaultCountry = getPhoneCountry("TZ");
const previewAccounts: Record<string, AuthenticatedUser> = {
  "9100000001": { user_id: 10001, full_name: "Dev01 Tester", user_name: "dev01" },
  "9100000002": { user_id: 10002, full_name: "Dev02 Tester", user_name: "dev02" },
};

export const LoginPage = () => {
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [submittedPhone, setSubmittedPhone] = useState<PhoneForm>();
  const [error, setError] = useState("");
  const setSession = useSessionStore((state) => state.setSession);
  const navigate = useNavigate();
  const phoneForm = useForm<PhoneForm>({ resolver: zodResolver(phoneSchema), defaultValues: { countryIsoCode: defaultCountry.isoCode, countryCode: defaultCountry.callingCode, mobileNumber: "" } });
  const otpForm = useForm<OtpForm>({ resolver: zodResolver(otpSchema), defaultValues: { countryIsoCode: defaultCountry.isoCode, countryCode: defaultCountry.callingCode, mobileNumber: "", otp: "" } });
  const showDevelopmentAccounts = import.meta.env.DEV && environment.isPreviewSession;

  const chooseCountry = (countryIsoCode: string) => {
    const country = getPhoneCountry(countryIsoCode);
    phoneForm.setValue("countryIsoCode", country.isoCode, { shouldValidate: true });
    phoneForm.setValue("countryCode", country.callingCode, { shouldValidate: true });
  };

  const requestOtp = async (values: PhoneForm) => {
    setError("");
    const country = getPhoneCountry(values.countryIsoCode);
    try {
      await requestPhoneOtp({ ...values, countryShortName: country.isoCode, country: country.name });
      setSubmittedPhone(values);
      otpForm.reset({ ...values, otp: "" });
      setStep("otp");
    } catch {
      setError("We could not send a verification code. Check the number and try again.");
    }
  };

  const verifyOtp = async (values: OtpForm) => {
    setError("");
    try {
      const response = await verifyPhoneOtp(values);
      setSession(response.data.token, response.data.user);
      navigate("/", { replace: true });
    } catch {
      setError("That code could not be verified. Please try again.");
    }
  };

  const signInDevelopmentAccount = (mobileNumber: string) => {
    setError("");
    const account = previewAccounts[mobileNumber];
    if (!account) { setError("This development account is not configured."); return; }
    setSession(`local-preview-${account.user_id}`, account);
    navigate("/", { replace: true });
  };

  return <main className="auth-page"><section className="auth-card"><div className="brand-mark"><MessageCircle size={26} /></div><p className="eyebrow">Welcome to</p><h1>Zee Chat</h1><p className="auth-copy">{step === "phone" ? "Sign in with your phone number to continue." : `We sent a code to ${submittedPhone?.countryCode} ${submittedPhone?.mobileNumber}.`}</p>{error ? <p className="form-error" role="alert">{error}</p> : null}{step === "phone" ? <form onSubmit={phoneForm.handleSubmit(requestOtp)}><label>Country<select aria-label="Country" value={phoneForm.watch("countryIsoCode")} onChange={(event) => chooseCountry(event.target.value)}>{phoneCountries.map((country) => <option key={country.isoCode} value={country.isoCode}>{country.name} ({country.callingCode})</option>)}</select></label><label>Country code<input readOnly {...phoneForm.register("countryCode")} /></label><label>Phone number<input autoComplete="tel" inputMode="tel" {...phoneForm.register("mobileNumber")} /></label><button className="primary-button" disabled={phoneForm.formState.isSubmitting}>{phoneForm.formState.isSubmitting ? <LoaderCircle className="spin" size={18} /> : "Send code"}</button></form> : <form onSubmit={otpForm.handleSubmit(verifyOtp)}><label>Verification code<input autoFocus autoComplete="one-time-code" inputMode="numeric" {...otpForm.register("otp")} /></label><button className="primary-button" disabled={otpForm.formState.isSubmitting}>{otpForm.formState.isSubmitting ? <LoaderCircle className="spin" size={18} /> : "Verify and continue"}</button><button className="text-button" type="button" onClick={() => setStep("phone")}>Use a different number</button></form>}{showDevelopmentAccounts ? <div className="development-login"><p>Local development accounts</p><button type="button" onClick={() => signInDevelopmentAccount("9100000001")}>Use Dev01 Tester</button><button type="button" onClick={() => signInDevelopmentAccount("9100000002")}>Use Dev02 Tester</button></div> : null}</section></main>;
};
