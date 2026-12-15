"use client";

import Image from "next/image";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Clock3, Plus, Minus, ShoppingBag } from "lucide-react";
import PageHero from "@/components/page-hero";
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
    api("/foods/" + id).then(result => setFood(result.food)).catch(err => setError(err.message)).finally(() => setLoading(false));
  }, [id]);

  async function add() {
    if (!user) return router.push("/login?next=" + encodeURIComponent("/menu/" + id));
    setAdding(true); setError("");
    try { await addToCart(food._id, quantity); router.push("/cart"); }
    catch (err) { setError(err.message); }
    finally { setAdding(false); }
  }

  if (loading) return <div className="container-shell page-body"><div className="loading-line" /></div>;
  if (!food) return <div className="container-shell page-body"><div className="empty-state"><h3>We couldn&apos;t find that dish.</h3><p>{error || "It may have moved off the menu."}</p><Link href="/menu" className="btn btn-dark">Back to the menu</Link></div></div>;

  return <>
    <PageHero eyebrow={food.category?.name || "From our kitchen"} title={<>{food.name}</>} description={food.description} />
    <section className="container-shell food-detail-layout page-body">
      <div className="food-detail-image"><Image src={food.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1200&q=85"} alt={food.name} fill sizes="(max-width: 760px) 100vw, 55vw" unoptimized /></div>
      <div className="food-detail-copy"><Link href="/menu" className="text-link"><ArrowLeft size={14} /> Back to menu</Link><span className="eyebrow food-detail-eyebrow">Made fresh for you</span><h1>{food.name}</h1><p>{food.description}</p><div className="food-detail-price">{money(food.price)}</div><div className="food-detail-meta"><span><Clock3 size={15} /> {food.preparationTime || 20} min preparation</span><span>{food.isAvailable === false ? "Currently unavailable" : "Freshly prepared to order"}</span></div><div className="food-detail-buy"><div className="quantity-control"><button onClick={() => setQuantity(value => Math.max(1, value - 1))} aria-label="Decrease quantity"><Minus size={14} /></button><span>{quantity}</span><button onClick={() => setQuantity(value => Math.min(99, value + 1))} aria-label="Increase quantity"><Plus size={14} /></button></div><button className="btn btn-dark" onClick={add} disabled={adding || food.isAvailable === false}>{adding ? "Adding…" : <><ShoppingBag size={16} /> Add to bag · {money(food.price * quantity)}</>}</button></div>{error && <div className="notice error">{error}</div>}<div className="food-detail-note">Have an allergy or dietary requirement? Please leave a note at checkout or contact our team before ordering.</div></div>
    </section>
  </>;
}
