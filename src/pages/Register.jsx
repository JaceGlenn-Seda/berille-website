import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Loader2, Eye, EyeOff, Check } from "lucide-react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import AuthLayout from "@/components/AuthLayout";
import GoogleIcon from "@/components/GoogleIcon";
import { toast } from "@/components/ui/use-toast";
import { safeReturnTo } from "@/lib/authReturnTo";
import { accountType } from "@/lib/profiles";

// Google sign-in shows only once the Google provider is switched on in Supabase (VITE_GOOGLE_LOGIN=true).
const GOOGLE_LOGIN = import.meta.env.VITE_GOOGLE_LOGIN === "true";
const field = "w-full h-12 rounded-none border border-[#e2dccf] bg-white px-4 text-[15px] outline-none focus:border-primary focus:ring-2 focus:ring-primary/15";
const primaryBtn = "w-full h-12 rounded-none bg-primary text-white font-medium inline-flex items-center justify-center gap-2 hover:bg-primary/90 disabled:opacity-50";

// One simple account for everyone: name, email, password. (?as=reader|author|print only changes the photo.)
export default function Register() {
  const [params] = useSearchParams();
  const preset = accountType(params.get("as"));
  const type = preset?.id || "";
  const [step, setStep] = useState("details");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const returnTo = safeReturnTo();
  const welcome = `/welcome${returnTo !== "/" ? `?returnTo=${encodeURIComponent(returnTo)}` : ""}`;
  const t = accountType(type);
  const rules = [["At least 8 characters", password.length >= 8], ["At least one number (0-9)", /\d/.test(password)]];
  const loginLink = "/login" + (returnTo !== "/" ? "?returnTo=" + encodeURIComponent(returnTo) : "");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!rules.every(([, ok]) => ok)) { setError("Please choose a stronger password"); return; }
    setLoading(true);
    try {
      await base44.auth.register({ email, password, account_type: type || null, full_name: name.trim() });
      try { if (type) localStorage.setItem("berille_signup_type", type); } catch {}
      setStep("otp");
    } catch (err) {
      if (err.code === "account_exists") setStep("exists");
      else setError(err.message || "Registration failed");
    } finally { setLoading(false); }
  };

  const verify = async () => {
    setError(""); setLoading(true);
    try {
      const result = await base44.auth.verifyOtp({ email, otpCode });
      if (result?.access_token) base44.auth.setToken(result.access_token);
      window.location.href = welcome;
    } catch (err) {
      setError(err.message || "Invalid verification code");
    } finally { setLoading(false); }
  };

  const resend = async () => {
    setError("");
    try { await base44.auth.resendOtp(email); toast({ title: "Code sent", description: "Check your email for the new code." }); }
    catch (err) { setError(err.message || "Failed to resend code"); }
  };

  const google = () => {
    try { if (type) localStorage.setItem("berille_signup_type", type); } catch {}
    base44.auth.loginWithProvider("google", welcome);
  };

  const err = error && <div className="mb-4 p-3 rounded-none bg-destructive/10 text-destructive text-sm">{error}</div>;

  if (step === "exists") {
    const toLogin = `/login?email=${encodeURIComponent(email)}${returnTo !== "/" ? "&returnTo=" + encodeURIComponent(returnTo) : ""}`;
    return (
      <AuthLayout title="Welcome back" subtitle={`You already have a Berille account with ${email}.`} scene="login"
        footer={<>Not your email? <button onClick={() => setStep("details")} className="text-primary font-medium underline underline-offset-4">Use another one</button></>}>
        <div className="space-y-3">
          <Link to={toLogin} className="w-full h-12 rounded-none bg-primary text-white font-medium inline-flex items-center justify-center hover:bg-primary/90">Log in instead</Link>
          {GOOGLE_LOGIN && <button type="button" onClick={google} className="w-full h-12 rounded-none border border-[#d9d2c3] bg-white text-[15px] font-medium inline-flex items-center justify-center gap-2 hover:bg-[#f4f1ea]"><GoogleIcon className="w-5 h-5" />Continue with Google</button>}
          <Link to={`/forgot-password?email=${encodeURIComponent(email)}`} className="block text-center text-sm text-primary underline underline-offset-4 pt-2">Forgot your password?</Link>
        </div>
      </AuthLayout>
    );
  }

  if (step === "otp") {
    return (
      <AuthLayout title="Check your email" subtitle={`We sent a code to ${email}. Enter all the digits.`} scene={t?.id || "reader"}>
        {err}
        <InputOTP maxLength={8} value={otpCode} onChange={(v) => setOtpCode(v.replace(/\D/g, ""))} pattern="^[0-9]*$" autoFocus autoComplete="one-time-code">
          <InputOTPGroup>{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <InputOTPSlot key={i} index={i} className="!rounded-none w-9 h-12 sm:w-11 sm:h-14 text-lg bg-white" />)}</InputOTPGroup>
        </InputOTP>
        <button className={`${primaryBtn} mt-6`} onClick={verify} disabled={loading || otpCode.length < 6}>
          {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Verifying…</> : "Verify and continue"}
        </button>
        <p className="text-sm text-foreground/70 mt-4">Didn't get it? <button onClick={resend} className="text-primary font-medium underline underline-offset-2">Send a new code</button></p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Create your free account" scene={t?.id || "reader"}
      subtitle="One free account to read, publish and print with Berille."
      footer={<>Already have an account? <Link to={loginLink} className="text-primary font-medium underline underline-offset-2">Log in</Link></>}>
      {GOOGLE_LOGIN && (
        <>
          <button type="button" onClick={google} className="w-full h-12 rounded-none border border-[#d9d2c3] bg-white text-[15px] font-medium inline-flex items-center justify-center gap-2 hover:bg-[#f4f1ea]">
            <GoogleIcon className="w-5 h-5" /> Continue with Google
          </button>
          <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-foreground/45"><span className="h-px flex-1 bg-[#e2dccf]" />or<span className="h-px flex-1 bg-[#e2dccf]" /></div>
        </>
      )}
      {err}
      <form onSubmit={submit} className="space-y-3">
        <input className={field} placeholder="Full name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required aria-label="Full name" />
        <input className={field} type="email" placeholder="Email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required aria-label="Email" />
        <div className="relative">
          <input className={`${field} pr-12`} type={show ? "text" : "password"} placeholder="Password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required aria-label="Password" />
          <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-foreground/50" aria-label={show ? "Hide password" : "Show password"}>{show ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}</button>
        </div>
        <ul className="pt-1 space-y-1.5">
          {rules.map(([label, ok]) => <li key={label} className={`flex items-center gap-2 text-[13px] ${ok ? "text-[#1F7A3F]" : "text-foreground/55"}`}><Check className="w-3.5 h-3.5" />{label}</li>)}
        </ul>
        <button type="submit" className={`${primaryBtn} !mt-6`} disabled={loading}>{loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Creating account…</> : "Continue"}</button>
        <p className="text-xs text-foreground/55 leading-relaxed">By creating an account you agree to be contacted by Berille about your orders and books. You can opt out of news at any time.</p>
      </form>
    </AuthLayout>
  );
}
