"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, UtensilsCrossed, X } from "lucide-react";
import FoodCard from "@/components/food-card";
import { api } from "@/lib/api";

export default function MenuPage() {
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([api("/foods?limit=100"), api("/categories")])
      .then(([foodResult, categoryResult]) => {
        if (!active) return;
        setFoods(foodResult.foods || []);
        setCategories(categoryResult.categories || []);
      })
      .catch(err => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => foods.filter(food => {
    const categoryId = typeof food.category === "object" ? food.category?._id : food.category;
    const matchesCategory = activeCategory === "all" || categoryId === activeCategory;
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || (food.name + " " + (food.description || "")).toLowerCase().includes(query);
    return matchesCategory && matchesSearch && food.isAvailable !== false;
  }), [foods, activeCategory, search]);

  return (
    <>
      <section className="df-page-hero">
        <div className="df-page-hero-inner">
          <div>
            <span className="df-eyebrow">Fresh from our kitchen</span>
            <h1>Find something<br /><em>you&apos;ll love.</em></h1>
            <p>Comforting favourites, thoughtful combinations and little surprises. Everything is prepared fresh when you order.</p>
          </div>
          <div className="df-page-hero-aside">
            <UtensilsCrossed size={22} />
            <strong style={{ display: "block", marginTop: 13, fontFamily: "Georgia, serif", fontSize: 19, fontWeight: 400 }}>Made fresh, never rushed.</strong>
            <p style={{ marginTop: 6 }}>Choose a dish, add it to your bag and we&apos;ll take it from there.</p>
          </div>
        </div>
      </section>

      <section className="df-container df-menu-main">
        <div className="df-menu-toolbar">
          <div className="df-menu-categories" aria-label="Filter menu by category">
            <button type="button" className={activeCategory === "all" ? "df-category active" : "df-category"} onClick={() => setActiveCategory("all")}>All dishes</button>
            {categories.map(category => <button type="button" key={category._id} className={activeCategory === category._id ? "df-category active" : "df-category"} onClick={() => setActiveCategory(category._id)}>{category.name}</button>)}
          </div>
          <label className="df-search">
            <Search size={17} />
            <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search the menu…" aria-label="Search the menu" />
            {search && <button type="button" onClick={() => setSearch("")} aria-label="Clear search"><X size={15} /></button>}
          </label>
        </div>

        <div className="df-menu-result-row">
          <div><span className="df-eyebrow">A good place to start</span><h2>{activeCategory === "all" ? "The menu" : categories.find(item => item._id === activeCategory)?.name || "The menu"}</h2></div>
          {!loading && <span className="df-result-count">{filtered.length} {filtered.length === 1 ? "dish" : "dishes"}</span>}
        </div>

        {loading ? (
          <div className="df-food-grid">{[1, 2, 3, 4, 5, 6].map(item => <div className="df-skeleton" key={item} />)}</div>
        ) : error ? (
          <div className="df-empty-state"><h2>We couldn&apos;t load the menu.</h2><p>{error}</p><button className="df-btn df-btn-primary" onClick={() => window.location.reload()}>Try again</button></div>
        ) : filtered.length ? (
          <div className="df-food-grid">{filtered.map(food => <FoodCard key={food._id} food={food} />)}</div>
        ) : (
          <div className="df-empty-state">
            <UtensilsCrossed size={28} />
            <h2>{foods.length ? "Nothing matches just yet." : "Our kitchen is getting ready."}</h2>
            <p>{foods.length ? "Try another search or choose a different category." : "Our menu is being prepared. Please check back soon."}</p>
            {foods.length ? <button className="df-btn df-btn-light" onClick={() => { setSearch(""); setActiveCategory("all"); }}>Clear filters</button> : <Link className="df-btn df-btn-primary" href="/reserve">Reserve a table <ArrowRight size={15} /></Link>}
          </div>
        )}
        <div className="df-menu-footnote"><span>All dishes are prepared fresh. Please let our team know about any allergies.</span><span>Prices are in PKR.</span></div>
      </section>
    </>
  );
}
