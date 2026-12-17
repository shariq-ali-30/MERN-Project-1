"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import FoodCard from "@/components/food-card";
import { api } from "@/lib/api";

export default function FeaturedMenu() {
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api("/foods?limit=4")
      .then(result => { if (active) setFoods((result.foods || []).slice(0, 3)); })
      .catch(() => {})
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  if (loading) return <div className="df-featured-grid">{[1, 2, 3].map(item => <div className="df-skeleton" key={item} />)}</div>;
  if (!foods.length) return (
    <div className="df-empty-state">
      <h2>Our kitchen is getting ready.</h2>
      <p>The menu will be here shortly. In the meantime, reserve a table and come say hello.</p>
      <Link href="/reserve" className="df-btn df-btn-primary">Reserve a table <ArrowRight size={15} /></Link>
    </div>
  );

  return <div className="df-featured-grid">{foods.map((food, index) => <FoodCard key={food._id} food={food} featured={index === 0} />)}</div>;
}
