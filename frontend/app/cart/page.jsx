"use client";

import Image from "next/image";

import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import PageHero from "@/components/page-hero";
import RequireAuth from "@/components/require-auth";
import { useCart } from "@/components/providers";
import { money } from "@/lib/api";
import { useState } from "react";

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
    } catch (err) { setError(err.message); }
    finally { setBusy(""); }
  }

  return (
    <section className="container-shell page-body">
      {error && <div className="notice error cart-error">{error}</div>}
      {loading ? <div className="loading-line" /> : items.length === 0 ? (
        <div className="empty-state cart-empty"><ShoppingBag size={32} /><h3>Your bag is taking a little breather.</h3><p>There is plenty of good food waiting in our kitchen. Find something that makes you hungry.</p><Link className="btn btn-dark" href="/menu">Explore the menu <ArrowRight size={15} /></Link></div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items-panel">
            <div className="cart-items-heading"><div><span className="eyebrow">Your selection</span><h2>A good choice.</h2></div><div className="cart-heading-actions"><span>{items.length} {items.length === 1 ? "item" : "items"}</span><button className="cart-remove" onClick={async () => { setBusy("clear"); setError(""); try { await clearCart(); } catch (err) { setError(err.message); } finally { setBusy(""); } }} disabled={busy === "clear"}>Clear bag</button></div></div>
            {items.map(item => {
              const food = item.food || {};
              return <article className="cart-item" key={item._id}>
                <div className="cart-item-photo">{food.image && <Image src={food.image} alt={food.name || "Food item"} fill sizes="72px" unoptimized />}</div>
                <div className="cart-item-info"><h3>{food.name || "Menu item"}</h3><p>{money(food.price)} each</p><button className="cart-remove" onClick={() => changeQuantity(item._id, 0)} disabled={busy === item._id}><Trash2 size={13} /> Remove</button></div>
                <div className="quantity-control"><button onClick={() => changeQuantity(item._id, item.quantity - 1)} disabled={busy === item._id} aria-label="Decrease quantity"><Minus size={13} /></button><span>{item.quantity}</span><button onClick={() => changeQuantity(item._id, item.quantity + 1)} disabled={busy === item._id || item.quantity >= 99} aria-label="Increase quantity"><Plus size={13} /></button></div>
                <strong className="cart-line-total">{money((food.price || 0) * item.quantity)}</strong>
              </article>;
            })}
            <Link href="/menu" className="continue-shopping">← Continue exploring the menu</Link>
          </div>
          <aside className="cart-summary"><span className="eyebrow">A little summary</span><h2>Your order</h2><div className="summary-line"><span>Subtotal</span><strong>{money(subtotal)}</strong></div><div className="summary-line"><span>Delivery</span><span className="summary-muted">Calculated at checkout</span></div><div className="summary-total"><span>Order subtotal</span><strong>{money(subtotal)}</strong></div><Link href="/checkout" className="btn btn-dark checkout-button">Continue to checkout <ArrowRight size={16} /></Link><p>Delivery charges, where applicable, are added by the restaurant. You will not be charged online.</p></aside>
        </div>
      )}
    </section>
  );
}

export default function CartPage() {
  return <><PageHero eyebrow="Saved for a good moment" title={<>Your bag,<br /><em>your little feast.</em></>} description="Take a look at your selection and make it yours." /><RequireAuth><CartContent /></RequireAuth></>;
}
