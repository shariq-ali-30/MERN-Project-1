"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, CheckCircle2, Clock3 } from "lucide-react";
import RequireAuth from "@/components/require-auth";
import { useAuth } from "@/components/providers";
import { api, dateForInput } from "@/lib/api";

const times = ["12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30", "22:00"];

function ReservationForm() {
  const { user } = useAuth();
  const router = useRouter();
  const [dateBounds, setDateBounds] = useState({ today: "", maxDate: "" });
  const [form, setForm] = useState({ customerName: user?.username || "", phone: user?.phone || "", guests: "2", reservationDate: "", reservationTime: "19:00", specialRequests: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    Promise.resolve().then(() => {
      const now = new Date();
      setDateBounds({
        today: dateForInput(now),
        maxDate: dateForInput(new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000)),
      });
    });
  }, []);

  const update = event => setForm(current => ({ ...current, [event.target.name]: event.target.value }));

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api("/reservations", { method: "POST", body: JSON.stringify({ ...form, guests: Number(form.guests) }) });
      setSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (success) return (
    <div className="df-reserve-success">
      <span className="df-success-mark"><CheckCircle2 size={30} /></span>
      <span className="df-eyebrow">Request received</span>
      <h2>Your table request is in.</h2>
      <p>Thank you, {form.customerName}. We have received your request for {form.reservationDate} at {form.reservationTime}. Our team will confirm it shortly.</p>
      <div className="df-reserve-success-actions">
        <button type="button" className="df-btn df-btn-primary" onClick={() => router.push("/account/reservations")}>My reservations</button>
        <button type="button" className="df-btn df-btn-light" onClick={() => router.push("/")}>Back to home</button>
      </div>
    </div>
  );

  return (
    <form onSubmit={submit}>
      <div className="df-reserve-fields">
        <div className="df-field"><label htmlFor="customerName">Your name</label><input id="customerName" className="df-input" name="customerName" value={form.customerName} onChange={update} required minLength={2} maxLength={80} placeholder="How should we welcome you?" /></div>
        <div className="df-field"><label htmlFor="phone">Contact number</label><input id="phone" className="df-input" name="phone" type="tel" value={form.phone} onChange={update} required maxLength={25} placeholder="+92 300 123 4567" /><small className="df-help">We&apos;ll use this only if we need to confirm a detail.</small></div>
        <div className="df-field"><label htmlFor="guests">Number of guests</label><select id="guests" className="df-input" name="guests" value={form.guests} onChange={update}>{Array.from({ length: 20 }, (_, index) => index + 1).map(number => <option key={number} value={number}>{number} {number === 1 ? "guest" : "guests"}</option>)}</select></div>
        <div className="df-field"><label htmlFor="reservationDate">Date</label><input id="reservationDate" type="date" className="df-input" name="reservationDate" value={form.reservationDate} onChange={update} required min={dateBounds.today} max={dateBounds.maxDate} /></div>
        <div className="df-field"><label htmlFor="reservationTime">Time</label><select id="reservationTime" className="df-input" name="reservationTime" value={form.reservationTime} onChange={update}>{times.map(time => <option key={time} value={time}>{time}</option>)}</select></div>
        <div className="df-field full"><label htmlFor="specialRequests">A note for our team <span>(optional)</span></label><textarea id="specialRequests" className="df-input" name="specialRequests" value={form.specialRequests} onChange={update} maxLength={500} placeholder="A birthday, a dietary note, a favourite corner…" /></div>
      </div>
      {error && <div className="df-notice df-notice-error" role="alert" style={{ marginTop: 16 }}>{error}</div>}
      <button className="df-btn df-btn-primary df-reserve-submit" type="submit" disabled={loading || !dateBounds.today}>{loading ? "Sending request…" : "Request a table"} <span>↗</span></button>
      <p className="df-help">Requests remain pending until confirmed by our team. You can book up to 90 days ahead.</p>
    </form>
  );
}

export default function ReservePage() {
  return (
    <>
      <section className="df-page-hero"><div className="df-page-hero-inner"><div><span className="df-eyebrow">We will keep a seat for you</span><h1>A table for<br /><em>good company.</em></h1><p>Tell us when you would like to visit. We&apos;ll do our best to make the moment feel special.</p></div></div></section>
      <section className="df-container df-reserve-layout">
        <div className="df-reserve-story">
          <Image src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1400&q=88" alt="Warm and welcoming restaurant dining room" fill sizes="(max-width: 820px) 100vw, 42vw" unoptimized />
          <div className="df-reserve-overlay">
            <span className="df-eyebrow">Come on in</span>
            <h2>Make yourself<br />at home.</h2>
            <p>For an easy lunch, a family gathering or an evening with friends, we&apos;d love to have you around our table.</p>
            <div className="df-reserve-details">
              <div><strong><Clock3 size={13} /> Opening hours</strong><small>Every day · 12 pm – 11 pm</small></div>
              <div><strong><CalendarDays size={13} /> Plan ahead</strong><small>Reservations up to 90 days ahead</small></div>
            </div>
          </div>
        </div>
        <div className="df-reserve-card">
          <span className="df-eyebrow">The details</span>
          <h2>Request your table</h2>
          <p>A few details and we&apos;ll take it from here.</p>
          <RequireAuth><ReservationForm /></RequireAuth>
        </div>
      </section>
    </>
  );
}
