"use client";

import Link from "next/link";
import { useAuth } from "@/components/providers";
import RequireAuth from "@/components/require-auth";
import PageHero from "@/components/page-hero";
import { UserRound, ClipboardList, CalendarDays, LogOut, Save } from "lucide-react";
import { api } from "@/lib/api";
import { useState } from "react";

function AccountContent() {
  const { user, logout, updateLocalUser } = useAuth();
  const [username, setUsername] = useState(user?.username || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  async function saveProfile(event) {
    event.preventDefault(); setSaving(true); setMessage(""); setError("");
    try {
      await api("/users/profile", { method: "PUT", body: JSON.stringify({ username, phone }) });
      updateLocalUser({ username, phone });
      setMessage("Your profile details have been saved.");
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }
  return <section className="container-shell page-body"><div className="account-welcome"><div className="account-avatar-large">{(user?.username || "G").slice(0,1).toUpperCase()}</div><div><span className="eyebrow">Your corner</span><h2>Welcome back, {user?.username}.</h2><p>{user?.email}</p></div></div><form className="account-profile-form" onSubmit={saveProfile}><div><span className="eyebrow">Your details</span><h3>Keep your information up to date.</h3></div><div className="account-profile-fields"><div className="form-field"><label htmlFor="profile-name">Your name</label><input id="profile-name" className="input-control" value={username} onChange={event => setUsername(event.target.value)} minLength={2} maxLength={50} required /></div><div className="form-field"><label htmlFor="profile-phone">Phone number</label><input id="profile-phone" className="input-control" value={phone} onChange={event => setPhone(event.target.value)} maxLength={25} /></div></div>{error && <div className="notice error">{error}</div>}{message && <div className="notice success">{message}</div>}<button className="btn btn-outline" type="submit" disabled={saving}><Save size={15} /> {saving ? "Saving…" : "Save profile"}</button></form><div className="account-link-grid"><Link href="/account/orders"><ClipboardList size={22} /><strong>Your orders</strong><span>Follow your latest orders and their status.</span><b>View orders →</b></Link><Link href="/account/reservations"><CalendarDays size={22} /><strong>Your reservations</strong><span>Keep your table plans in one place.</span><b>View reservations →</b></Link><div><UserRound size={22} /><strong>Your account</strong><span>{user?.emailVerified ? "Your email address is verified." : "Please verify your email address."}</span><b>{user?.role || "Customer"}</b></div></div><button className="btn btn-outline account-logout" onClick={logout}><LogOut size={16} /> Sign out</button></section>;
}

export default function AccountPage() {
  return <><PageHero eyebrow="Your corner" title={<>Good to have<br /><em>you here.</em></>} description="Your orders, reservations and little details, all in one place." /><RequireAuth><AccountContent /></RequireAuth></>;
}
