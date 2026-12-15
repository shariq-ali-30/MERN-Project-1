"use client";

import Link from "next/link";
import { useState } from "react";
import { Mail } from "lucide-react";
import AuthLayout from "@/components/auth-layout";
import { api } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault(); setError(""); setMessage(""); setLoading(true);
    try {
      const result = await api("/auth/forgot-password", { method: "POST", body: JSON.stringify({ email }) });
      setMessage(result.message || "If an account exists, a reset link has been sent.");
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  return (
    <AuthLayout eyebrow="A fresh start" title="Forgot your password?" description="It happens. Share the email address on your account and we will send you a secure reset link.">
      <form className="auth-form" onSubmit={submit}>
        <div className="form-field"><label htmlFor="email">Email address</label><div className="field-with-icon"><Mail size={16} /><input id="email" className="input-control" type="email" required placeholder="you@example.com" value={email} onChange={event => setEmail(event.target.value)} /></div></div>
        {error && <div className="notice error">{error}</div>}
        {message && <div className="notice success">{message}</div>}
        <button className="btn btn-dark auth-submit" type="submit" disabled={loading}>{loading ? "Sending link…" : "Send reset link"} <span>↗</span></button>
      </form>
      <div className="auth-bottom"><Link href="/login">Back to sign in</Link></div>
    </AuthLayout>
  );
}
