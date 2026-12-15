"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, SlidersHorizontal, X, UtensilsCrossed } from "lucide-react";
import PageHero from "@/components/page-hero";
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
    Promise.all([api("/foods?limit=100"), api("/categories")])
      .then(([foodResult, categoryResult]) => {
        setFoods(foodResult.foods || []);
        setCategories(categoryResult.categories || []);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => foods.filter(food => {
    const categoryId = typeof food.category === "object" ? food.category?._id : food.category;
    const matchesCategory = activeCategory === "all" || categoryId === activeCategory;
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || (food.name + " " + food.description).toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  }), [foods, activeCategory, search]);

  return (
    <>
      <PageHero eyebrow="Fresh from our kitchen" title={<>The menu is<br /><em>always worth a look.</em></>} description="A little comfort, a little curiosity and ingredients that get the attention they deserve. Everything prepared fresh, just for you." aside={<div className="menu-hero-note"><UtensilsCrossed size={22} /><strong>Good food, no fuss.</strong><span>Explore the menu and find your new favourite.</span></div>} />
      <section className="container-shell page-body menu-page-body">
        <div className="menu-toolbar">
          <div className="menu-category-list">
            <button className={activeCategory === "all" ? "category-chip active" : "category-chip"} onClick={() => setActiveCategory("all")}>All dishes</button>
            {categories.map(category => <button key={category._id} className={activeCategory === category._id ? "category-chip active" : "category-chip"} onClick={() => setActiveCategory(category._id)}>{category.name}</button>)}
          </div>
          <label className="menu-search"><Search size={17} /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Find something lovely…" /><button type="button" onClick={() => setSearch("")} aria-label="Clear search">{search && <X size={15} />}</button></label>
        </div>
        <div className="menu-results-heading"><div><span className="eyebrow">Made fresh, ordered with ease</span><h2>{activeCategory === "all" ? "A little something for everyone" : categories.find(item => item._id === activeCategory)?.name}</h2></div><span className="results-count">{filtered.length} {filtered.length === 1 ? "dish" : "dishes"}</span></div>
        {loading ? <div className="food-grid">{[1,2,3,4,5,6].map(item => <div className="food-skeleton" key={item}><div /><span /><span /></div>)}</div> :
          error ? <div className="notice error">{error}</div> :
          filtered.length ? <div className="food-grid">{filtered.map(food => <FoodCard key={food._id} food={food} />)}</div> :
          <div className="empty-state menu-empty"><UtensilsCrossed size={29} /><h3>{foods.length ? "Nothing by that name just yet." : "Our kitchen is getting ready."}</h3><p>{foods.length ? "Try another search or choose a different category." : "Our menu is being prepared. Please check back soon, or contact us and we will help you find something lovely."}</p>{foods.length ? <button className="btn btn-outline" onClick={() => { setSearch(""); setActiveCategory("all"); }}>Clear filters</button> : <a className="btn btn-outline" href="tel:+923001234567">Call the restaurant</a>}</div>
        }
        <div className="menu-footnote"><span>All dishes are prepared fresh. Please let our team know about any allergies or dietary requirements.</span><span>Prices are in PKR and may change seasonally.</span></div>
      </section>
    </>
  );
}
