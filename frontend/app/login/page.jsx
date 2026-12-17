"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole, Mail } from "lucide-react";
import AuthLayout from "@/components/auth-layout";
import { useAuth } from "@/components/providers";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await login(form);
      const next = new URLSearchParams(window.location.search).get("next");
      router.push(next && next.startsWith("/") && !next.startsWith("//") && !next.includes("\\") ? next : result.user?.role === "admin" ? "/admin" : result.user?.role === "staff" ? "/admin/orders" : "/account/orders");
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  return (
    <AuthLayout eyebrow="Welcome back" title="Good to see you." description="Sign in to order something lovely or pick up where you left off.">
      <form className="auth-form" onSubmit={submit}>
        <div className="form-field"><label htmlFor="email">Email address</label><div className="field-with-icon"><Mail size={16} /><input id="email" className="input-control" type="email" autoComplete="email" required placeholder="you@example.com" value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} /></div></div>
        <div className="form-field"><div className="label-row"><label htmlFor="password">Password</label><Link href="/forgot-password">Forgot password?</Link></div><div className="field-with-icon"><LockKeyhole size={16} /><input id="password" className="input-control" type="password" autoComplete="current-password" required placeholder="Your password" value={form.password} onChange={event => setForm({ ...form, password: event.target.value })} /></div></div>
        {error && <div className="notice error" role="alert">{error}</div>}
        <button className="btn btn-dark auth-submit" type="submit" disabled={loading}>{loading ? "Signing you in…" : "Sign in to your account"} <span>↗</span></button>
      </form>
      <div className="auth-bottom">New around here? <Link href="/signup">Create an account</Link></div>
    </AuthLayout>
  );
}
