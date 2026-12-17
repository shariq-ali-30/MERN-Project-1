"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock3, Minus, Plus, ShoppingBag } from "lucide-react";
import { api, money } from "@/lib/api";
import { useAuth, useCart } from "@/components/providers";

export default function FoodDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [food, setFood] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    let active = true;
    api("/foods/" + id)
      .then(result => { if (active) setFood(result.food); })
      .catch(err => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  async function add() {
    if (!user) return router.push("/login?next=" + encodeURIComponent("/menu/" + id));
    setAdding(true);
    setError("");
    try {
      await addToCart(food._id, quantity);
      router.push("/cart");
    } catch (err) {
      setError(err.message);
    } finally {
      setAdding(false);
    }
  }

  if (loading) return <main className="df-container df-detail-wrap"><div className="df-skeleton" /></main>;
  if (!food) return <main className="df-container df-detail-wrap"><div className="df-empty-state"><h2>We couldn&apos;t find that dish.</h2><p>{error || "It may have moved off the menu."}</p><Link href="/menu" className="df-btn df-btn-primary">Back to menu <ArrowRight size={15} /></Link></div></main>;

  return (
    <main className="df-container df-detail-wrap">
      <div className="df-breadcrumb"><Link href="/menu"><ArrowLeft size={13} /> Menu</Link><span>/</span><span>{food.category?.name || "From our kitchen"}</span></div>
      <section className="df-detail-grid">
        <div className="df-detail-photo">
          <Image src={food.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1300&q=85"} alt={food.name} fill priority sizes="(max-width: 820px) 100vw, 55vw" unoptimized />
        </div>
        <div className="df-detail-copy">
          <span className="df-eyebrow">{food.category?.name || "Fresh from the kitchen"}</span>
          <h1>{food.name}</h1>
          <p className="df-detail-description">{food.description || "Prepared fresh by our kitchen, with care in every detail."}</p>
          <div className="df-detail-price">{money(food.price)}</div>
          <div className="df-detail-meta">
            <span><Clock3 size={15} /> {food.preparationTime || 20} min preparation</span>
            <span>{food.isAvailable === false ? "Currently unavailable" : "Prepared fresh to order"}</span>
          </div>
          <div className="df-detail-buy">
            <div className="df-quantity">
              <button type="button" onClick={() => setQuantity(value => Math.max(1, value - 1))} aria-label="Decrease quantity"><Minus size={14} /></button>
              <span>{quantity}</span>
              <button type="button" onClick={() => setQuantity(value => Math.min(99, value + 1))} aria-label="Increase quantity"><Plus size={14} /></button>
            </div>
            <button type="button" className="df-btn df-btn-primary" onClick={add} disabled={adding || food.isAvailable === false}>
              {adding ? "Adding to bag…" : <><ShoppingBag size={16} /> Add to bag · {money(food.price * quantity)}</>}
            </button>
          </div>
          {error && <div className="df-notice df-notice-error" style={{ marginTop: 15 }} role="alert">{error}</div>}
          <div className="df-detail-note">Have an allergy or dietary requirement? Please leave a note at checkout or contact our team before ordering.</div>
        </div>
      </section>
    </main>
  );
}
