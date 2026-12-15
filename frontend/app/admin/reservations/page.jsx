"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Search, Users, Clock3 } from "lucide-react";
import { api, shortDate } from "@/lib/api";

const statusClass = status => "status-pill status-" + String(status || "pending").toLowerCase();

export default function AdminReservationsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  async function load(showLoading = true) {
    if (showLoading) setLoading(true);
    try { const result = await api("/reservations?limit=100"); setItems(result.reservations || []); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { Promise.resolve().then(() => load(false)); }, []);

  async function updateStatus(item, status) {
    setBusy(item._id); setError("");
    try {
      const result = await api("/reservations/" + item._id + "/status", { method: "PUT", body: JSON.stringify({ status }) });
      setItems(current => current.map(row => row._id === item._id ? result.reservation : row));
    } catch (err) { setError(err.message); }
    finally { setBusy(""); }
  }

  const visible = items.filter(item => {
    const text = (item.customerName + " " + item.phone + " " + (item.user?.email || "")).toLowerCase();
    return text.includes(search.toLowerCase()) && (filter === "all" || item.status === filter);
  });

  return <div className="admin-page">
    <div className="admin-page-heading"><div><span className="eyebrow">Make room for everyone</span><h1>Reservations</h1><p>Confirm table requests, prepare for guests and keep the day flowing.</p></div><div className="heading-count"><strong>{items.filter(item => ["pending","confirmed"].includes(item.status)).length}</strong><span>Active requests</span></div></div>
    {error && <div className="notice error admin-notice">{error}</div>}
    <div className="admin-toolbar"><label className="admin-search"><Search size={16} /><input placeholder="Search guest or phone…" value={search} onChange={event => setSearch(event.target.value)} /></label><select className="admin-filter-select" value={filter} onChange={event => setFilter(event.target.value)}><option value="all">All statuses</option>{["pending","confirmed","completed","cancelled"].map(status => <option key={status} value={status}>{status}</option>)}</select><span>{visible.length} reservations</span></div>
    {loading ? <div className="admin-panel"><div className="loading-line" /></div> : visible.length ? <div className="admin-reservation-grid">{visible.map(item => <article className="admin-reservation-card" key={item._id}><div className="admin-reservation-date"><span>{new Date(item.reservationDate).toLocaleDateString("en-PK", { month: "short" })}</span><strong>{new Date(item.reservationDate).getDate()}</strong></div><div className="admin-reservation-detail"><div className="reservation-history-top"><strong>{item.customerName}</strong><span className={statusClass(item.status)}>{item.status}</span></div><div className="reservation-meta"><span><Clock3 size={14} /> {item.reservationTime}</span><span><Users size={14} /> {item.guests} guests</span></div><p>{item.phone} · {shortDate(item.reservationDate)}</p>{item.specialRequests && <blockquote>{item.specialRequests}</blockquote>}<div className="reservation-admin-actions">{item.status === "pending" && <button className="btn btn-dark" disabled={busy === item._id} onClick={() => updateStatus(item, "confirmed")}>Confirm table</button>}{item.status === "confirmed" && <button className="btn btn-outline" disabled={busy === item._id} onClick={() => updateStatus(item, "completed")}>Mark completed</button>}{["pending","confirmed"].includes(item.status) && <button className="table-action danger-link" disabled={busy === item._id} onClick={() => updateStatus(item, "cancelled")}>Cancel</button>}</div></div></article>)}</div> : <div className="admin-panel panel-empty-state"><CalendarDays size={26} /><h3>No reservations found.</h3><p>Table requests from guests will show up here.</p></div>}
  </div>;
}
