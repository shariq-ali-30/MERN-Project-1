"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import RequireAuth from "@/components/require-auth";
import { useCart } from "@/components/providers";
import { money } from "@/lib/api";

function CartContent() {
  const { cart, updateCartItem, removeCartItem, clearCart, loading, subtotal } = useCart();
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const items = cart?.items || [];

  async function changeQuantity(itemId, quantity) {
    setBusy(itemId);
    setError("");
    try {
      if (quantity < 1) await removeCartItem(itemId);
      else await updateCartItem(itemId, quantity);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  }

  async function clearBag() {
    if (!window.confirm("Remove all items from your bag?")) return;
    setBusy("clear");
    setError("");
    try { await clearCart(); }
    catch (err) { setError(err.message); }
    finally { setBusy(""); }
  }

  if (loading) return <section className="df-container df-cart-layout"><div className="df-skeleton" /></section>;

  if (!items.length) return (
    <section className="df-cart-empty">
      <span className="df-cart-empty-icon"><ShoppingBag size={26} /></span>
      <span className="df-eyebrow">A little something is missing</span>
      <h2>Your bag is taking a break.</h2>
      <p>There is plenty of good food waiting in our kitchen. Find something that makes you hungry and we&apos;ll save it here.</p>
      <Link href="/menu" className="df-btn df-btn-primary">Explore the menu <ArrowRight size={15} /></Link>
    </section>
  );

  return (
    <section className="df-container df-cart-layout">
      <div>
        {error && <div className="df-notice df-notice-error" role="alert" style={{ marginBottom: 14 }}>{error}</div>}
        <div className="df-cart-panel">
          <div className="df-panel-heading">
            <div><span className="df-eyebrow">Your selection</span><h2>A good choice.</h2></div>
            <div className="df-cart-heading-actions"><span>{items.length} {items.length === 1 ? "item" : "items"}</span><button className="df-plain-action" type="button" onClick={clearBag} disabled={busy === "clear"}>{busy === "clear" ? "Clearing…" : "Clear bag"}</button></div>
          </div>
          {items.map(item => {
            const food = item.food || {};
            return (
              <article className="df-cart-line" key={item._id}>
                <div className="df-cart-photo">
                  {food.image ? <Image src={food.image} alt={food.name || "Food item"} fill sizes="92px" unoptimized /> : <ShoppingBag size={20} />}
                </div>
                <div className="df-cart-item">
                  <h3>{food.name || "Menu item"}</h3>
                  <p>{money(food.price)} each</p>
                  <button type="button" className="df-plain-action" onClick={() => changeQuantity(item._id, 0)} disabled={busy === item._id}><Trash2 size={12} /> Remove</button>
                </div>
                <div className="df-quantity">
                  <button type="button" onClick={() => changeQuantity(item._id, item.quantity - 1)} disabled={busy === item._id} aria-label="Decrease quantity"><Minus size={13} /></button>
                  <span>{item.quantity}</span>
                  <button type="button" onClick={() => changeQuantity(item._id, item.quantity + 1)} disabled={busy === item._id || item.quantity >= 99} aria-label="Increase quantity"><Plus size={13} /></button>
                </div>
                <strong className="df-cart-line-total">{money((food.price || 0) * item.quantity)}</strong>
              </article>
            );
          })}
          <Link href="/menu" className="df-continue">← Continue exploring the menu</Link>
        </div>
      </div>
      <aside className="df-summary-card">
        <span className="df-eyebrow">A little summary</span>
        <h2>Your order</h2>
        <div className="df-summary-line"><span>Subtotal</span><strong>{money(subtotal)}</strong></div>
        <div className="df-summary-line"><span>Delivery</span><span className="df-muted">Calculated at checkout</span></div>
        <div className="df-summary-total"><span>Order subtotal</span><strong>{money(subtotal)}</strong></div>
        <Link href="/checkout" className="df-btn df-btn-primary">Continue to checkout <ArrowRight size={15} /></Link>
        <p className="df-summary-note">Delivery charges, where applicable, are added by the restaurant. No online payment is taken here.</p>
      </aside>
    </section>
  );
}

export default function CartPage() {
  return (
    <>
      <section className="df-page-hero"><div className="df-page-hero-inner"><div><span className="df-eyebrow">Saved for a good moment</span><h1>Your bag,<br /><em>your little feast.</em></h1><p>Take a look at your selection and make it yours.</p></div></div></section>
      <RequireAuth><CartContent /></RequireAuth>
    </>
  );
}
