"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MailCheck } from "lucide-react";
import AuthLayout from "@/components/auth-layout";
import { api } from "@/lib/api";

export default function VerifyEmailPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    const address = new URLSearchParams(window.location.search).get("email") || "";
    if (address) {
      api("/auth/verify-email", { method: "POST", body: JSON.stringify({ email: address }) })
        .then(result => {
          setEmail(address);
          setSuccess(result.message || "A verification code has been sent.");
        })
        .catch(err => {
          setEmail(address);
          setError(err.message);
        });
    }
  }, []);

  async function verify(event) {
    event.preventDefault();
    setError(""); setSuccess(""); setLoading(true);
    try {
      await api("/auth/verify-otp", { method: "POST", body: JSON.stringify({ email, otp }) });
      setSuccess("Your email is verified. You can now sign in.");
      setVerified(true);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  async function resend() {
    setError(""); setSuccess(""); setResending(true);
    try {
      const result = await api("/auth/resend-verification", { method: "POST", body: JSON.stringify({ email }) });
      setSuccess(result.message || "A new code has been sent.");
    } catch (err) { setError(err.message); }
    finally { setResending(false); }
  }

  return (
    <AuthLayout eyebrow="One little check" title="Check your inbox." description="We sent a six-digit verification code to the email address you used to sign up.">
      <form className="auth-form" onSubmit={verify}>
        <div className="verification-icon"><MailCheck size={27} /></div>
        <div className="form-field"><label htmlFor="email">Email address</label><input id="email" className="input-control" type="email" required value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com" /></div>
        <div className="form-field"><label htmlFor="otp">Six-digit code</label><input id="otp" className="input-control otp-input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}" required value={otp} onChange={event => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="• • • • • •" /></div>
        {error && <div className="notice error" role="alert">{error}</div>}
        {success && <div className="notice success" role="status">{success}</div>}
        {verified ? <button className="btn btn-dark auth-submit" type="button" onClick={() => router.push("/login")}>Continue to sign in ↗</button> : <button className="btn btn-dark auth-submit" type="submit" disabled={loading}>{loading ? "Checking code…" : "Verify email"} <span>↗</span></button>}
      </form>
      {!verified && <div className="auth-bottom">Did not receive a code? <button className="inline-button" type="button" onClick={resend} disabled={resending || !email}>{resending ? "Sending…" : "Send another"}</button></div>}
      <div className="auth-bottom"><Link href="/login">Back to sign in</Link></div>
    </AuthLayout>
  );
}
