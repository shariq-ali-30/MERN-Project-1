"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, Clock3, Users } from "lucide-react";
import PageHero from "@/components/page-hero";
import RequireAuth from "@/components/require-auth";
import { api, shortDate } from "@/lib/api";

const statusClass = status => "status-pill status-" + String(status || "pending").toLowerCase();

function ReservationsContent() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  useEffect(() => {
    api("/reservations/my-reservations").then(result => setItems(result.reservations || [])).catch(err => setError(err.message)).finally(() => setLoading(false));
  }, []);

  async function cancel(id) {
    setBusy(id); setError("");
    try {
      await api("/reservations/" + id + "/cancel", { method: "PUT" });
      setItems(current => current.map(item => item._id === id ? { ...item, status: "cancelled" } : item));
    } catch (err) { setError(err.message); }
    finally { setBusy(""); }
  }

  return <section className="container-shell page-body">
    {error && <div className="notice error">{error}</div>}
    {loading ? <div className="loading-line" /> : items.length === 0 ? <div className="empty-state"><CalendarDays size={30} /><h3>No table plans yet.</h3><p>There is always room for a good meal. Make a reservation and we will take it from there.</p><Link href="/reserve" className="btn btn-dark">Reserve a table</Link></div> :
      <div className="reservation-history-grid">{items.map(item => <article className="reservation-history-card" key={item._id}><div className="reservation-date-block"><span>{new Date(item.reservationDate).toLocaleDateString("en-PK", { month: "short" })}</span><strong>{new Date(item.reservationDate).getDate()}</strong><small>{new Date(item.reservationDate).toLocaleDateString("en-PK", { weekday: "long" })}</small></div><div className="reservation-history-info"><div className="reservation-history-top"><strong>{item.customerName}</strong><span className={statusClass(item.status)}>{item.status}</span></div><div className="reservation-meta"><span><Clock3 size={14} /> {item.reservationTime}</span><span><Users size={14} /> {item.guests} guests</span></div><p>{shortDate(item.reservationDate)}</p>{["pending","confirmed"].includes(item.status) && <button className="table-action" onClick={() => cancel(item._id)} disabled={busy === item._id}>{busy === item._id ? "Cancelling…" : "Cancel reservation"}</button>}</div></article>)}</div>
    }
  </section>;
}

export default function ReservationsHistoryPage() {
  return <><PageHero eyebrow="Your plans" title={<>Save a seat<br /><em>for later.</em></>} description="Your upcoming visits and past table requests." /><RequireAuth><ReservationsContent /></RequireAuth></>;
}
