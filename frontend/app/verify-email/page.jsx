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
  const inputRefs = useRef([]);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [verified, setVerified] = useState(false);
  const [missingEmail, setMissingEmail] = useState(false);
  const [checking, setChecking] = useState(true);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    let active = true;
    const address = window.sessionStorage.getItem(PENDING_EMAIL_KEY) || "";

    Promise.resolve().then(() => {
      if (!active) return;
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
          if (!active) return;
          window.sessionStorage.setItem(SENT_EMAIL_KEY, address);
          setSuccess(result.message || "Your verification code is on its way.");
        })
        .catch(err => {
          if (!active) return;
          requestedRef.current = false;
          setError(err.message || "We couldn't send the code. Please try again.");
        })
        .finally(() => { if (active) setChecking(false); });
    });

    return () => { active = false; };
  }, []);

  function updateDigit(index, rawValue) {
    const digits = String(rawValue || "").replace(/\D/g, "");
    if (!digits) {
      setCode(current => current.map((value, position) => position === index ? "" : value));
      return;
    }
    if (digits.length > 1) {
      const pasted = digits.slice(0, 6).split("");
      const next = ["", "", "", "", "", ""];
      pasted.forEach((digit, position) => { next[position] = digit; });
      setCode(next);
      inputRefs.current[Math.min(pasted.length, 5)]?.focus();
      return;
    }
    setCode(current => current.map((value, position) => position === index ? digits : value));
    if (index < 5) inputRefs.current[index + 1]?.focus();
  }

  function handlePaste(event) {
    event.preventDefault();
    const digits = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!digits) return;
    const next = ["", "", "", "", "", ""];
    digits.split("").forEach((digit, index) => { next[index] = digit; });
    setCode(next);
    inputRefs.current[Math.min(digits.length, 5)]?.focus();
  }

  function handleKeyDown(event, index) {
    if (event.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (event.key === "ArrowRight" && index < 5) {
      event.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  }

  async function verify(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (!email) return setMissingEmail(true);
    const otp = code.join("");
    if (!/^\d{6}$/.test(otp)) return setError("Please enter all six digits from your email.");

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
      setCode(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
      setSuccess(result.message || "A new verification code has been sent.");
    } catch (err) {
      setError(err.message || "We couldn't send another code. Please try again.");
    } finally {
      setResending(false);
    }
  }

  return (
    <AuthLayout eyebrow="One final step" title={<>Your inbox<br /><em>has the key.</em></>} description="Enter the six-digit code we sent to the email address you used when creating your account.">
      {missingEmail ? (
        <div className="auth-form">
          <div className="notice error" role="alert">This tab doesn&apos;t have a pending sign-up email. Please return to sign up and we&apos;ll carry your email into verification automatically.</div>
          <Link className="auth-submit" href="/signup">Back to create account <ArrowRight size={16} /></Link>
          <div className="auth-bottom"><Link href="/login">Already verified? Sign in</Link></div>
        </div>
      ) : verified ? (
        <div className="auth-form">
          <div className="notice success" role="status"><ShieldCheck size={17} /> {success}</div>
          <button className="auth-submit" type="button" onClick={() => router.push("/login")}>Continue to sign in <ArrowRight size={16} /></button>
        </div>
      ) : (
        <form className="auth-form" onSubmit={verify}>
          <div className="df-verification-recipient">
            <MailCheck size={20} />
            <span><small>Code sent to</small><strong>{email || "Loading your sign-up email…"}</strong></span>
          </div>
          <div className="form-field">
            <label>Verification code</label>
            <div className="df-otp-grid" onPaste={handlePaste} role="group" aria-label="Six-digit verification code">
              {code.map((digit, index) => (
                <input
                  key={index}
                  ref={element => { inputRefs.current[index] = element; }}
                  className="df-otp-cell"
                  type="text"
                  inputMode="numeric"
                  autoComplete={index === 0 ? "one-time-code" : "off"}
                  aria-label={"Digit " + (index + 1) + " of 6"}
                  maxLength={index === 0 ? 6 : 1}
                  value={digit}
                  onChange={event => updateDigit(index, event.target.value)}
                  onKeyDown={event => handleKeyDown(event, index)}
                  onFocus={event => event.target.select()}
                  disabled={!email || checking || loading}
                  autoFocus={index === 0}
                />
              ))}
            </div>
            <small className="df-otp-caption">Enter each digit in its own box, or paste the complete code. The code is valid for 10 minutes.</small>
          </div>
          {checking && <div className="df-notice df-notice-success">Preparing your verification email…</div>}
          {error && <div className="notice error" role="alert">{error}</div>}
          {success && <div className="notice success" role="status">{success}</div>}
          <button className="auth-submit" type="submit" disabled={checking || loading || code.join("").length !== 6}>
            {loading ? "Verifying code…" : "Verify email"} <ArrowRight size={16} />
          </button>
          <div className="auth-bottom">Didn&apos;t receive a code? <button className="inline-button" type="button" onClick={resend} disabled={!email || checking || resending}>{resending ? "Sending…" : "Send a new code"}</button></div>
          <div className="auth-bottom"><Link href="/signup">Use a different email</Link></div>
        </form>
      )}
    </AuthLayout>
  );
}
