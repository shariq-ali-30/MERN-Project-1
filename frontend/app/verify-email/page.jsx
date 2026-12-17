"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, MailCheck, ShieldCheck } from "lucide-react";
import AuthLayout from "@/components/auth-layout";
import { api } from "@/lib/api";

const PENDING_EMAIL_KEY = "dineflow_pending_verification_email";
const SENT_EMAIL_KEY = "dineflow_verification_sent";

export default function VerifyEmailPage() {
  const router = useRouter();
  const requestedRef = useRef(false);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [verified, setVerified] = useState(false);
  const [missingEmail, setMissingEmail] = useState(false);
  const [checking, setChecking] = useState(true);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    const address = window.sessionStorage.getItem(PENDING_EMAIL_KEY) || "";
    if (!address) {
      setMissingEmail(true);
      setChecking(false);
      return;
    }

    setEmail(address);
    if (window.sessionStorage.getItem(SENT_EMAIL_KEY) === address) {
      setSuccess("Your verification code has already been sent. Check your inbox.");
      setChecking(false);
      return;
    }

    if (requestedRef.current) return;
    requestedRef.current = true;
    api("/auth/verify-email", { method: "POST", body: JSON.stringify({ email: address }) })
      .then(result => {
        window.sessionStorage.setItem(SENT_EMAIL_KEY, address);
        setSuccess(result.message || "Your verification code is on its way.");
      })
      .catch(err => {
        requestedRef.current = false;
        setError(err.message || "We couldn't send the code. Please try again.");
      })
      .finally(() => setChecking(false));
  }, []);

  async function verify(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (!email) return setMissingEmail(true);
    if (!/^\d{6}$/.test(otp)) return setError("Enter the six-digit code from your email.");

    setLoading(true);
    try {
      await api("/auth/verify-otp", { method: "POST", body: JSON.stringify({ email, otp }) });
      window.sessionStorage.removeItem(PENDING_EMAIL_KEY);
      window.sessionStorage.removeItem(SENT_EMAIL_KEY);
      setSuccess("Your email is verified. You can now sign in.");
      setVerified(true);
    } catch (err) {
      setError(err.message || "That code couldn't be verified. Check it and try again.");
    } finally {
      setLoading(false);
    }
  }

  async function resend() {
    setError("");
    setSuccess("");
    setResending(true);
    try {
      const result = await api("/auth/resend-verification", { method: "POST", body: JSON.stringify({ email }) });
      window.sessionStorage.setItem(SENT_EMAIL_KEY, email);
      setOtp("");
      setSuccess(result.message || "A new verification code has been sent.");
    } catch (err) {
      setError(err.message || "We couldn't send another code. Please try again.");
    } finally {
      setResending(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="One final step"
      title={<>Check your<br /><em>inbox.</em></>}
      description="We've sent a six-digit code to the email address you used when creating your account."
    >
      {missingEmail ? (
        <div className="auth-form">
          <div className="notice error" role="alert">This tab doesn't have a pending sign-up email. Please return to sign up and we'll carry your email into verification automatically.</div>
          <Link className="btn btn-dark auth-submit" href="/signup">Back to create account <ArrowRight size={16} /></Link>
          <div className="auth-bottom"><Link href="/login">Already verified? Sign in</Link></div>
        </div>
      ) : verified ? (
        <div className="auth-form">
          <div className="notice success" role="status"><ShieldCheck size={17} /> {success}</div>
          <button className="btn btn-dark auth-submit" type="button" onClick={() => router.push("/login")}>Continue to sign in <ArrowRight size={16} /></button>
        </div>
      ) : (
        <form className="auth-form" onSubmit={verify}>
          <div className="verification-icon"><MailCheck size={27} /></div>
          <div className="verification-recipient">
            <MailCheck size={20} aria-hidden="true" />
            <span><small>Verification code sent to</small><strong>{email || "Loading your sign-up email…"}</strong></span>
          </div>
          <div className="form-field">
            <label htmlFor="otp">Six-digit verification code</label>
            <input
              id="otp"
              className="input-control otp-input"
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              maxLength={6}
              pattern="[0-9]{6}"
              required
              value={otp}
              onChange={event => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="• • • • • •"
              disabled={!email || checking}
              aria-describedby="otp-help"
            />
            <small className="form-note" id="otp-help">The code is valid for 10 minutes. You can paste it from your email.</small>
          </div>
          {error && <div className="notice error" role="alert">{error}</div>}
          {success && <div className="notice success" role="status">{success}</div>}
          <button className="btn btn-dark auth-submit" type="submit" disabled={checking || loading || otp.length !== 6}>
            {checking ? "Preparing verification…" : loading ? "Verifying code…" : "Verify email"} <ArrowRight size={16} />
          </button>
          <div className="auth-bottom">Didn't receive a code? <button className="inline-button" type="button" onClick={resend} disabled={!email || checking || resending}>{resending ? "Sending…" : "Send a new code"}</button></div>
          <div className="auth-bottom"><Link href="/signup">Use a different email</Link></div>
        </form>
      )}
    </AuthLayout>
  );
}