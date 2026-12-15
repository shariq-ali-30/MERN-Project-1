"use client";

import Image from "next/image";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { api } from "@/lib/api";
import FoodCard from "@/components/food-card";

const previews = [
  { name: "Charred chicken & herb rice", description: "Green chutney, pickled onion, warm basmati", price: 1450, image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=900&q=85" },
  { name: "Slow-roasted tomato pasta", description: "Fresh basil, parmesan, olive oil", price: 1650, image: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=900&q=85" },
  { name: "Smoky garden flatbread", description: "Roasted vegetables, whipped feta, za'atar", price: 1250, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900&q=85" },
];

export default function FeaturedMenu() {
  const [foods, setFoods] = useState([]);
  useEffect(() => {
    api("/foods?featured=true&limit=3").then(result => setFoods(result.foods || [])).catch(() => setFoods([]));
  }, []);

  return (
    <div className="dish-grid">
      {foods.length > 0 ? foods.slice(0, 3).map(food => <FoodCard key={food._id} food={food} featured />) :
        previews.map((food, index) => (
          <article className="food-card preview-card" key={food.name}>
            <Link href="/menu" className="food-image-wrap"><Image src={food.image} alt={food.name} fill sizes="(max-width: 760px) 38vw, 30vw" unoptimized className="food-image" /><span className="food-tag">{index === 0 ? "A guest favourite" : "From our kitchen"}</span></Link>
            <div className="food-card-content">
              <div className="food-card-heading"><div><h3>{food.name}</h3><p>{food.description}</p></div><strong>Rs. {food.price.toLocaleString("en-PK")}</strong></div>
              <div className="food-card-bottom"><span className="prep-time">Made fresh to order</span><Link href="/menu" className="add-food-button">Explore <ArrowRight size={14} /></Link></div>
            </div>
          </article>
        ))
      }
    </div>
  );
}
