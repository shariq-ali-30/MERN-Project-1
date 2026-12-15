"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole, Mail, UserRound } from "lucide-react";
import AuthLayout from "@/components/auth-layout";
import { useAuth } from "@/components/providers";

export default function SignupPage() {
  const { signup } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ username: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (form.password !== form.confirmPassword) return setError("Passwords do not match.");
    if (form.password.length < 8) return setError("Password must be at least 8 characters long.");
    setLoading(true);
    try {
      await signup({ username: form.username, email: form.email, password: form.password });
      router.push("/verify-email?email=" + encodeURIComponent(form.email));
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  return (
    <AuthLayout eyebrow="Pull up a chair" title="Make yourself at home." description="Create an account to order online, reserve a table and keep your favourite moments close.">
      <form className="auth-form" onSubmit={submit}>
        <div className="form-field"><label htmlFor="username">Your name</label><div className="field-with-icon"><UserRound size={16} /><input id="username" className="input-control" autoComplete="name" required minLength={2} maxLength={50} placeholder="What should we call you?" value={form.username} onChange={event => setForm({ ...form, username: event.target.value })} /></div></div>
        <div className="form-field"><label htmlFor="email">Email address</label><div className="field-with-icon"><Mail size={16} /><input id="email" className="input-control" type="email" autoComplete="email" required placeholder="you@example.com" value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} /></div></div>
        <div className="form-field"><label htmlFor="password">Create password</label><div className="field-with-icon"><LockKeyhole size={16} /><input id="password" className="input-control" type="password" autoComplete="new-password" required minLength={8} placeholder="At least 8 characters" value={form.password} onChange={event => setForm({ ...form, password: event.target.value })} /></div></div>
        <div className="form-field"><label htmlFor="confirmPassword">Confirm password</label><input id="confirmPassword" className="input-control" type="password" autoComplete="new-password" required placeholder="Enter it once more" value={form.confirmPassword} onChange={event => setForm({ ...form, confirmPassword: event.target.value })} /></div>
        {error && <div className="notice error" role="alert">{error}</div>}
        <button className="btn btn-dark auth-submit" type="submit" disabled={loading}>{loading ? "Creating your account…" : "Create account"} <span>↗</span></button>
        <p className="form-note">By creating an account, you agree to receive essential order and reservation updates.</p>
      </form>
      <div className="auth-bottom">Already have an account? <Link href="/login">Sign in</Link></div>
    </AuthLayout>
  );
}
