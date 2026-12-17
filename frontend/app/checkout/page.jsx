"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, MapPin, ShoppingBag } from "lucide-react";
import RequireAuth from "@/components/require-auth";
import { useAuth, useCart } from "@/components/providers";
import { api, money } from "@/lib/api";

function CheckoutForm() {
  const { user } = useAuth();
  const { cart, subtotal, refreshCart, loading: cartLoading } = useCart();
  const router = useRouter();
  const [form, setForm] = useState({ fulfillmentMethod: "delivery", deliveryAddress: "", contactPhone: user?.phone || "", customerNote: "", paymentMethod: "cash_on_delivery" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState(null);
  const items = cart?.items || [];

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await api("/orders", { method: "POST", body: JSON.stringify(form) });
      setOrder(result.order);
      await refreshCart();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (cartLoading) return <section className="df-container df-checkout-layout"><div className="df-skeleton" /></section>;
  if (order) return (
    <section className="df-success-card">
      <span className="df-success-mark"><CheckCircle2 size={31} /></span>
      <span className="df-eyebrow">Order received</span>
      <h2>We&apos;ll take it from here.</h2>
      <p>Your order <strong>{order.orderNumber}</strong> is with our team. We&apos;ll keep you updated as it makes its way from our kitchen to your table.</p>
      <div className="df-summary-total"><span>Order total</span><strong>{money(order.totalAmount)}</strong></div>
      <button className="df-btn df-btn-primary" type="button" onClick={() => router.push("/account/orders")}>View your order <span>↗</span></button>
    </section>
  );
  if (!items.length) return (
    <section className="df-cart-empty">
      <span className="df-cart-empty-icon"><ShoppingBag size={26} /></span>
      <h2>Your bag is empty.</h2><p>There is nothing to check out just yet.</p>
      <Link href="/menu" className="df-btn df-btn-primary">Explore the menu</Link>
    </section>
  );

  return (
    <form className="df-container df-checkout-layout" onSubmit={submit}>
      <div className="df-checkout-form">
        <div className="df-checkout-step"><span className="df-step-number">01</span><div><h2>How would you like it?</h2><p>Choose delivery or collect your order from us.</p></div></div>
        <div className="df-choice-grid">
          <label className={form.fulfillmentMethod === "delivery" ? "df-choice selected" : "df-choice"}>
            <input type="radio" name="fulfillmentMethod" value="delivery" checked={form.fulfillmentMethod === "delivery"} onChange={event => setForm({ ...form, fulfillmentMethod: event.target.value })} />
            <span className="df-choice-icon"><MapPin size={17} /></span><span><strong>Deliver to me</strong><small>Fresh to your door</small></span>
          </label>
          <label className={form.fulfillmentMethod === "pickup" ? "df-choice selected" : "df-choice"}>
            <input type="radio" name="fulfillmentMethod" value="pickup" checked={form.fulfillmentMethod === "pickup"} onChange={event => setForm({ ...form, fulfillmentMethod: event.target.value })} />
            <span className="df-choice-icon"><ShoppingBag size={17} /></span><span><strong>I&apos;ll collect</strong><small>Pick up at the restaurant</small></span>
          </label>
        </div>
        {form.fulfillmentMethod === "delivery" && (
          <div className="df-field"><label htmlFor="deliveryAddress">Delivery address</label><textarea id="deliveryAddress" className="df-input" required maxLength={500} placeholder="House, street, area and any helpful directions" value={form.deliveryAddress} onChange={event => setForm({ ...form, deliveryAddress: event.target.value })} /></div>
        )}

        <div className="df-checkout-step"><span className="df-step-number">02</span><div><h2>Your details</h2><p>So our team knows where to find you.</p></div></div>
        <div className="df-field"><label htmlFor="contactPhone">Contact number</label><input id="contactPhone" className="df-input" type="tel" required maxLength={25} value={form.contactPhone} onChange={event => setForm({ ...form, contactPhone: event.target.value })} placeholder="+92 300 123 4567" /><small className="df-help">Our team uses this number only to coordinate your delivery or pickup.</small></div>
        <div className="df-field"><label htmlFor="customerNote">A note for the kitchen <span>(optional)</span></label><textarea id="customerNote" className="df-input" maxLength={500} value={form.customerNote} onChange={event => setForm({ ...form, customerNote: event.target.value })} placeholder="Allergies, delivery instructions or anything we should know…" /></div>

        <div className="df-checkout-step"><span className="df-step-number">03</span><div><h2>Payment</h2><p>Pay when your order reaches you or at the restaurant.</p></div></div>
        <div className="df-payment-list">
          <label className={form.paymentMethod === "cash_on_delivery" ? "df-payment selected" : "df-payment"}>
            <input type="radio" name="paymentMethod" value="cash_on_delivery" checked={form.paymentMethod === "cash_on_delivery"} onChange={event => setForm({ ...form, paymentMethod: event.target.value })} />
            <span><strong>Cash on delivery</strong><small>Pay when your order arrives</small></span>
          </label>
          <label className={form.paymentMethod === "cash_at_restaurant" ? "df-payment selected" : "df-payment"}>
            <input type="radio" name="paymentMethod" value="cash_at_restaurant" checked={form.paymentMethod === "cash_at_restaurant"} onChange={event => setForm({ ...form, paymentMethod: event.target.value })} />
            <span><strong>Cash at restaurant</strong><small>Pay when you collect</small></span>
          </label>
        </div>

        {error && <div className="df-notice df-notice-error" role="alert" style={{ marginTop: 18 }}>{error}</div>}
        <button className="df-btn df-btn-primary df-checkout-submit" type="submit" disabled={loading}>{loading ? "Placing your order…" : "Place order"} <span>↗</span></button>
        <p className="df-help">Delivery charges, where applicable, are added by the restaurant. No online payment is taken here.</p>
      </div>

      <aside className="df-checkout-summary">
        <span className="df-eyebrow">Your selection</span><h2>Order summary</h2>
        {items.map(item => <div className="df-order-row" key={item._id}><span className="df-order-qty">{item.quantity}</span><span>{item.food?.name || "Menu item"}</span><strong>{money((item.food?.price || 0) * item.quantity)}</strong></div>)}
        <div className="df-summary-line"><span>Subtotal</span><strong>{money(subtotal)}</strong></div>
        <div className="df-summary-line"><span>Delivery</span><span className="df-muted">{form.fulfillmentMethod === "pickup" ? "No delivery fee" : "Calculated by restaurant"}</span></div>
        <div className="df-summary-total"><span>Order subtotal</span><strong>{money(subtotal)}</strong></div>
      </aside>
    </form>
  );
}

export default function CheckoutPage() {
  return (
    <>
      <section className="df-checkout-head df-container"><span className="df-eyebrow">Almost around the table</span><h1>One last thing,<br /><em>then it&apos;s on its way.</em></h1><p>Check your selection, add a few details and our kitchen will get started.</p></section>
      <RequireAuth><CheckoutForm /></RequireAuth>
    </>
  );
}
