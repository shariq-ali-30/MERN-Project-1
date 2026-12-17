"use client";

import Image from "next/image";
import Link from "next/link";
import { Clock3, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { money } from "@/lib/api";
import { useAuth, useCart } from "@/components/providers";

export default function FoodCard({ food, featured = false }) {
  const router = useRouter();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState("");
  const image = food.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=900&q=85";
  const category = typeof food.category === "object" ? food.category?.name : "";

  async function handleAdd() {
    if (!user) {
      router.push("/login?next=" + encodeURIComponent("/menu/" + food._id));
      return;
    }
    setAdding(true);
    setMessage("");
    try {
      await addToCart(food._id, 1);
      setMessage("Added to your bag");
    } catch (error) {
      setMessage(error.message || "This dish could not be added right now.");
    } finally {
      setAdding(false);
      window.setTimeout(() => setMessage(""), 2800);
    }
  }

  return (
    <article className="df-food-card">
      <Link href={food._id ? "/menu/" + food._id : "/menu"} className="df-food-image">
        <Image src={image} alt={food.name || "Freshly prepared dish"} fill sizes="(max-width: 560px) 100vw, (max-width: 820px) 50vw, 33vw" unoptimized />
        {(featured || category) && <span className="df-food-label">{featured ? "A house favourite" : category || "From our kitchen"}</span>}
      </Link>
      <div className="df-food-body">
        <div className="df-food-top">
          <div>
            <h3>{food.name}</h3>
            <p>{food.description || "Freshly prepared by our kitchen."}</p>
          </div>
          <strong className="df-food-price">{money(food.price)}</strong>
        </div>
        <div className="df-food-bottom">
          <span className="df-prep-time"><Clock3 size={13} /> {food.preparationTime || 20} min</span>
          <button type="button" className="df-add-button" onClick={handleAdd} disabled={adding || food.isAvailable === false}>
            {adding ? "Adding…" : <><Plus size={14} /> Add</>}
          </button>
        </div>
        {message && <p className="df-inline-feedback" role="status">{message}</p>}
      </div>
    </article>
  );
}
