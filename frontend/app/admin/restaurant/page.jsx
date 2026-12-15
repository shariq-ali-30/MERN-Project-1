"use client";

import { useEffect, useState } from "react";
import { Store, Save, ImagePlus } from "lucide-react";
import { api } from "@/lib/api";

const blank = { name: "Saffron & Stone", address: "DHA Phase 6, Karachi, Pakistan", phone: "+92 300 123 4567", email: "hello@saffronandstone.pk", website: "", logo: "", banner: "", description: "", openingHours: "Daily, 12:00 pm – 11:00 pm" };

export default function AdminRestaurantPage() {
  const [form, setForm] = useState(blank);
  const [exists, setExists] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    api("/restaurant").then(result => {
      const data = result.restaurant || result.data;
      if (data) {
        setExists(true);
        setForm(current => ({ ...current, ...data, openingHours: typeof data.openingHours === "string" ? data.openingHours : JSON.stringify(data.openingHours || {}) }));
      }
    }).catch(err => {
      if (!err.message.toLowerCase().includes("not been configured")) setError(err.message);
    }).finally(() => setLoading(false));
  }, []);

  async function submit(event) {
    event.preventDefault(); setSaving(true); setError(""); setSuccess("");
    try {
      const method = exists ? "PUT" : "POST";
      await api("/restaurant", { method, body: JSON.stringify(form) });
      setExists(true);
      setSuccess("Restaurant profile saved.");
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  return <div className="admin-page">
    <div className="admin-page-heading"><div><span className="eyebrow">The details behind the welcome</span><h1>Restaurant profile</h1><p>Keep your public restaurant information accurate and up to date.</p></div><div className="heading-count"><Store size={22} /><span>{exists ? "Profile active" : "Setup needed"}</span></div></div>
    {error && <div className="notice error admin-notice">{error}</div>}{success && <div className="notice success admin-notice">{success}</div>}
    {loading ? <div className="admin-panel"><div className="loading-line" /></div> : <form className="admin-panel restaurant-settings-form" onSubmit={submit}>
      <div className="settings-section-title"><span className="settings-icon"><Store size={18} /></span><div><h2>Public details</h2><p>These details help guests recognise and contact you.</p></div></div>
      <div className="admin-form-two"><div className="form-field"><label>Restaurant name</label><input className="input-control" required value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} /></div><div className="form-field"><label>Contact email</label><input className="input-control" type="email" required value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} /></div></div>
      <div className="form-field"><label>Address</label><input className="input-control" required value={form.address} onChange={event => setForm({ ...form, address: event.target.value })} /></div>
      <div className="admin-form-two"><div className="form-field"><label>Phone number</label><input className="input-control" required value={form.phone} onChange={event => setForm({ ...form, phone: event.target.value })} /></div><div className="form-field"><label>Website</label><input className="input-control" type="url" value={form.website} onChange={event => setForm({ ...form, website: event.target.value })} placeholder="https://…" /></div></div>
      <div className="form-field"><label>Description</label><textarea className="input-control" maxLength={2000} value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} placeholder="Tell guests a little about your restaurant…" /></div>
      <div className="settings-section-title settings-section-spaced"><span className="settings-icon"><ImagePlus size={18} /></span><div><h2>Brand imagery</h2><p>Use public image URLs for your logo and cover image.</p></div></div>
      <div className="admin-form-two"><div className="form-field"><label>Logo URL</label><input className="input-control" type="url" value={form.logo || ""} onChange={event => setForm({ ...form, logo: event.target.value })} placeholder="https://…" /></div><div className="form-field"><label>Banner image URL</label><input className="input-control" type="url" value={form.banner || ""} onChange={event => setForm({ ...form, banner: event.target.value })} placeholder="https://…" /></div></div>
      <div className="settings-section-title settings-section-spaced"><span className="settings-icon"><Store size={18} /></span><div><h2>Opening hours</h2><p>Keep the format simple, for example: Daily, 12 pm – 11 pm.</p></div></div>
      <div className="form-field"><label>Opening hours</label><input className="input-control" value={form.openingHours || ""} onChange={event => setForm({ ...form, openingHours: event.target.value })} /></div>
      <div className="settings-submit"><span className="form-note">Changes are visible wherever the restaurant profile is used.</span><button className="btn btn-dark" disabled={saving}><Save size={16} /> {saving ? "Saving…" : "Save profile"}</button></div>
    </form>}
  </div>;
}
