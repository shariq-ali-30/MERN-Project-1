"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole, Mail, UserRound, ArrowRight } from "lucide-react";
import AuthLayout from "@/components/auth-layout";
import { useAuth } from "@/components/providers";

const PENDING_EMAIL_KEY = "dineflow_pending_verification_email";

export default function SignupPage() {
  const { signup } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ username: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    const email = form.email.trim().toLowerCase();

    if (form.password !== form.confirmPassword) return setError("Your passwords do not match. Please check both fields.");
    if (form.password.length < 8) return setError("Use at least 8 characters for your password.");

    setLoading(true);
    try {
      await signup({ username: form.username.trim(), email, password: form.password });
      // Keep the address in this tab so the verification step can reuse it
      // without putting personal information into the URL or asking again.
      window.sessionStorage.setItem(PENDING_EMAIL_KEY, email);
      window.sessionStorage.removeItem("dineflow_verification_sent");
      router.push("/verify-email");
    } catch (err) {
      setError(err.message || "We couldn't create your account. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="A place at our table"
      title={<>Let&apos;s get<br /><em>you settled in.</em></>}
      description="Create your account to order from the menu, book a table and keep all your visits in one place."
    >
      <form className="auth-form" onSubmit={submit}>
        <div className="form-field">
          <label htmlFor="username">Your name</label>
          <div className="field-with-icon">
            <UserRound size={17} aria-hidden="true" />
            <input id="username" className="input-control" autoComplete="name" required minLength={2} maxLength={50} placeholder="How should we welcome you?" value={form.username} onChange={event => setForm({ ...form, username: event.target.value })} />
          </div>
        </div>
        <div className="form-field">
          <label htmlFor="email">Email address</label>
          <div className="field-with-icon">
            <Mail size={17} aria-hidden="true" />
            <input id="email" className="input-control" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} />
          </div>
          <small className="form-note">We&apos;ll send your six-digit verification code to this address.</small>
        </div>
        <div className="form-field">
          <label htmlFor="password">Create password</label>
          <div className="field-with-icon">
            <LockKeyhole size={17} aria-hidden="true" />
            <input id="password" className="input-control" type="password" autoComplete="new-password" required minLength={8} maxLength={128} placeholder="At least 8 characters" value={form.password} onChange={event => setForm({ ...form, password: event.target.value })} />
          </div>
        </div>
        <div className="form-field">
          <label htmlFor="confirmPassword">Confirm password</label>
          <input id="confirmPassword" className="input-control" type="password" autoComplete="new-password" required minLength={8} maxLength={128} placeholder="Enter your password once more" value={form.confirmPassword} onChange={event => setForm({ ...form, confirmPassword: event.target.value })} />
        </div>
        {error && <div className="notice error" role="alert">{error}</div>}
        <button className="btn btn-dark auth-submit" type="submit" disabled={loading}>
          {loading ? "Creating your account…" : "Create account"} <ArrowRight size={16} />
        </button>
        <p className="form-note">Your details stay with your account and are used for order and reservation updates.</p>
      </form>
      <div className="auth-bottom">Already have an account? <Link href="/login">Sign in</Link></div>
    </AuthLayout>
  );
}