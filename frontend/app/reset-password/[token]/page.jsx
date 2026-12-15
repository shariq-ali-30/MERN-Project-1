"use client";

import Link from "next/link";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { LockKeyhole } from "lucide-react";
import AuthLayout from "@/components/auth-layout";
import { api } from "@/lib/api";

export default function ResetPasswordPage() {
  const params = useParams();
  const router = useRouter();
  const [form, setForm] = useState({ newPassword: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault(); setError("");
    if (form.newPassword !== form.confirmPassword) return setError("Passwords do not match.");
    if (form.newPassword.length < 8) return setError("Password must be at least 8 characters long.");
    setLoading(true);
    try {
      await api("/auth/reset-password/" + params.token, { method: "POST", body: JSON.stringify({ newPassword: form.newPassword }) });
      setSuccess(true);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  return (
    <AuthLayout eyebrow="A new beginning" title="Choose a new password." description="Make it something strong and memorable. The reset link is valid for ten minutes.">
      {success ? <div className="auth-form"><div className="notice success">Your password has been updated. Please sign in with your new password.</div><button className="btn btn-dark auth-submit" onClick={() => router.push("/login")}>Continue to sign in ↗</button></div> :
        <form className="auth-form" onSubmit={submit}>
          <div className="form-field"><label htmlFor="newPassword">New password</label><div className="field-with-icon"><LockKeyhole size={16} /><input id="newPassword" className="input-control" type="password" autoComplete="new-password" required minLength={8} value={form.newPassword} onChange={event => setForm({ ...form, newPassword: event.target.value })} placeholder="At least 8 characters" /></div></div>
          <div className="form-field"><label htmlFor="confirmPassword">Confirm new password</label><input id="confirmPassword" className="input-control" type="password" autoComplete="new-password" required value={form.confirmPassword} onChange={event => setForm({ ...form, confirmPassword: event.target.value })} placeholder="Enter it once more" /></div>
          {error && <div className="notice error">{error}</div>}
          <button className="btn btn-dark auth-submit" type="submit" disabled={loading}>{loading ? "Updating password…" : "Save new password"} <span>↗</span></button>
        </form>}
      <div className="auth-bottom"><Link href="/login">Back to sign in</Link></div>
    </AuthLayout>
  );
}
