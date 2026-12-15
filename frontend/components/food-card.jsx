"use client";

import Image from "next/image";
import Link from "next/link";
import { Plus, Clock3 } from "lucide-react";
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

  async function handleAdd() {
    if (!user) {
      router.push("/login?next=/menu");
      return;
    }
    setAdding(true);
    setMessage("");
    try {
      await addToCart(food._id, 1);
      setMessage("Added to bag");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setAdding(false);
      window.setTimeout(() => setMessage(""), 2600);
    }
  }

  return (
    <article className="food-card">
      <Link href={food._id ? "/menu/" + food._id : "/menu"} className="food-image-wrap">
        <Image src={image} alt={food.name || "Freshly prepared dish"} fill sizes="(max-width: 640px) 38vw, (max-width: 1024px) 45vw, 300px" unoptimized className="food-image" />
        {featured && <span className="food-tag">House favourite</span>}
      </Link>
      <div className="food-card-content">
        <div className="food-card-heading">
          <div><h3>{food.name}</h3><p>{food.category?.name || food.description}</p></div>
          <strong>{money(food.price)}</strong>
        </div>
        <div className="food-card-bottom">
          <span className="prep-time"><Clock3 size={13} /> {food.preparationTime || 20} min</span>
          <button className="add-food-button" onClick={handleAdd} disabled={adding || food.isAvailable === false} aria-label={"Add " + food.name + " to bag"}>
            {adding ? "Adding…" : <><Plus size={16} /> Add</>}
          </button>
        </div>
        {message && <p className="inline-feedback" role="status">{message}</p>}
      </div>
    </article>
  );
}
