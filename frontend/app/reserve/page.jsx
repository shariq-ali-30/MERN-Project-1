"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, Clock3, Users, CheckCircle2 } from "lucide-react";
import PageHero from "@/components/page-hero";
import RequireAuth from "@/components/require-auth";
import { useAuth } from "@/components/providers";
import { api, dateForInput } from "@/lib/api";

const times = ["12:00","12:30","13:00","13:30","14:00","14:30","15:00","17:00","17:30","18:00","18:30","19:00","19:30","20:00","20:30","21:00","21:30","22:00"];

function ReservationForm() {
  const { user } = useAuth();
  const router = useRouter();
  const [dateBounds, setDateBounds] = useState({ today: "", maxDate: "" });
  const today = dateBounds.today;
  const maxDate = dateBounds.maxDate;
  const [form, setForm] = useState({ customerName: user?.username || "", phone: user?.phone || "", guests: "2", reservationDate: "", reservationTime: "19:00", specialRequests: "" });
  useEffect(() => {
    Promise.resolve().then(() => {
      const now = new Date();
      setDateBounds({
        today: dateForInput(now),
        maxDate: dateForInput(new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000)),
      });
    });
  }, []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const update = event => setForm(current => ({ ...current, [event.target.name]: event.target.value }));

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api("/reservations", { method: "POST", body: JSON.stringify({ ...form, guests: Number(form.guests) }) });
      setSuccess(true);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  if (success) return <div className="reservation-success"><span><CheckCircle2 size={35} /></span><h2>Your table request is in.</h2><p>Thank you, {form.customerName}. We have received your reservation request for {form.reservationDate} at {form.reservationTime}. You can follow its status from your account.</p><div><button className="btn btn-dark" onClick={() => router.push("/account/reservations")}>View my reservations</button><button className="btn btn-outline" onClick={() => router.push("/")}>Back to home</button></div></div>;

  return (
    <form className="reservation-form" onSubmit={submit}>
      <div className="form-field"><label htmlFor="customerName">Your name</label><input id="customerName" className="input-control" name="customerName" value={form.customerName} onChange={update} required minLength={2} maxLength={80} placeholder="How should we welcome you?" /></div>
      <div className="form-field"><label htmlFor="phone">Contact number</label><input id="phone" className="input-control" name="phone" value={form.phone} onChange={update} required maxLength={25} placeholder="+92 300 123 4567" /><small className="form-note">We'll use this if our team needs to confirm a detail about your table.</small></div>
      <div className="reservation-fields-three">
        <div className="form-field"><label htmlFor="guests">Guests</label><div className="field-with-icon"><Users size={16} /><select id="guests" className="input-control" name="guests" value={form.guests} onChange={update}>{Array.from({ length: 20 }, (_, index) => index + 1).map(number => <option key={number} value={number}>{number} {number === 1 ? "guest" : "guests"}</option>)}</select></div></div>
        <div className="form-field"><label htmlFor="reservationDate">Date</label><div className="field-with-icon"><CalendarDays size={16} /><input id="reservationDate" type="date" className="input-control" name="reservationDate" value={form.reservationDate} onChange={update} required min={today} max={maxDate} /></div></div>
        <div className="form-field"><label htmlFor="reservationTime">Time</label><div className="field-with-icon"><Clock3 size={16} /><select id="reservationTime" className="input-control" name="reservationTime" value={form.reservationTime} onChange={update}>{times.map(time => <option key={time} value={time}>{time}</option>)}</select></div></div>
      </div>
      <div className="form-field"><label htmlFor="specialRequests">A note for our team <span>(optional)</span></label><textarea id="specialRequests" className="input-control" name="specialRequests" value={form.specialRequests} onChange={update} maxLength={500} placeholder="A birthday, a dietary note, a favourite corner…" /></div>
      {error && <div className="notice error" role="alert">{error}</div>}
      <button className="btn btn-dark reservation-submit" type="submit" disabled={loading}>{loading ? "Sending request…" : "Request a table"} <span>↗</span></button>
      <p className="form-note">Reservations are requests and remain pending until confirmed by our team. You can book up to 90 days ahead.</p>
    </form>
  );
}

export default function ReservePage() {
  return (
    <>
      <PageHero eyebrow="We will keep a seat for you" title={<>A table for<br /><em>good company.</em></>} description="Tell us when you would like to visit. We will do our best to make the moment feel special." />
      <section className="container-shell reservation-layout page-body">
        <div className="reservation-intro"><span className="eyebrow">Come on in</span><h2 className="serif">Make yourself<br /><em>at home.</em></h2><p>Whether it is a quick lunch, a family gathering or an evening with friends, we look forward to having you around our table.</p><div className="reservation-info"><div><Clock3 size={18} /><span><strong>Opening hours</strong><small>Every day · 12:00 pm – 11:00 pm</small></span></div><div><MapPinIcon /><span><strong>Find us</strong><small>DHA Phase 6, Karachi, Pakistan</small></span></div></div><div className="reservation-tip">For groups larger than 10, please call us so our team can help arrange your visit.</div></div>
        <div className="reservation-form-card"><span className="eyebrow">The details</span><h2>Request your table</h2><p>Just a few details and we will take it from here.</p><RequireAuth><ReservationForm /></RequireAuth></div>
      </section>
    </>
  );
}

function MapPinIcon() {
  return <span className="pin-outline">⌖</span>;
}
