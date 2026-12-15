"use client";

import Image from "next/image";

import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Archive, X, ImagePlus, Utensils } from "lucide-react";
import { api, money } from "@/lib/api";

const blank = { name: "", description: "", price: "", category: "", image: "", preparationTime: "20", isAvailable: true, isFeatured: false };

export default function AdminFoodsPage() {
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function load(showLoading = true) {
    if (showLoading) setLoading(true);
    try {
      const [foodResult, categoryResult] = await Promise.all([api("/foods/admin/all?limit=100"), api("/categories/admin/all")]);
      setFoods(foodResult.foods || []);
      setCategories(categoryResult.categories || []);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { Promise.resolve().then(() => load(false)); }, []);

  function startCreate() { setForm({ ...blank, category: categories[0]?._id || "" }); setEditing(null); setOpen(true); setError(""); setSuccess(""); }
  function startEdit(food) {
    setForm({
      name: food.name || "", description: food.description || "", price: food.price || "",
      category: typeof food.category === "object" ? food.category?._id : food.category,
      image: food.image || "", preparationTime: food.preparationTime || 20,
      isAvailable: food.isAvailable !== false, isFeatured: !!food.isFeatured,
    });
    setEditing(food._id); setOpen(true); setError(""); setSuccess("");
  }

  async function submit(event) {
    event.preventDefault(); setSaving(true); setError(""); setSuccess("");
    const payload = { ...form, price: Number(form.price), preparationTime: Number(form.preparationTime) };
    try {
      if (editing) await api("/foods/" + editing, { method: "PUT", body: JSON.stringify(payload) });
      else await api("/foods", { method: "POST", body: JSON.stringify(payload) });
      setSuccess(editing ? "Menu item updated." : "Menu item created.");
      setOpen(false); await load();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  async function archive(food) {
    if (!window.confirm("Archive " + food.name + "? It will no longer appear in the public menu.")) return;
    try { await api("/foods/" + food._id, { method: "DELETE" }); setSuccess("Menu item archived."); await load(); }
    catch (err) { setError(err.message); }
  }

  const filtered = foods.filter(food => (food.name + " " + food.description).toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="admin-page">
      <div className="admin-page-heading"><div><span className="eyebrow">Your kitchen, your menu</span><h1>Food menu</h1><p>Add new dishes, update prices and keep availability up to date.</p></div><button className="btn btn-dark" onClick={startCreate}><Plus size={16} /> Add a dish</button></div>
      {error && <div className="notice error admin-notice">{error}</div>}{success && <div className="notice success admin-notice">{success}</div>}
      <div className="admin-toolbar"><label className="admin-search"><Search size={16} /><input placeholder="Search menu items…" value={search} onChange={event => setSearch(event.target.value)} /></label><span>{filtered.length} menu items</span></div>
      {loading ? <div className="admin-panel"><div className="loading-line" /></div> : filtered.length ? <div className="admin-panel admin-food-table"><div className="responsive-table"><table className="data-table"><thead><tr><th>Dish</th><th>Category</th><th>Price</th><th>Availability</th><th>Actions</th></tr></thead><tbody>{filtered.map(food => <tr key={food._id}><td><div className="admin-food-name"><div className="admin-food-thumb">{food.image ? <Image src={food.image} alt="" fill sizes="42px" unoptimized /> : <Utensils size={16} />}</div><span><strong>{food.name}</strong><small>{food.isFeatured ? "House favourite" : (food.preparationTime || 20) + " min prep"}</small></span></div></td><td>{food.category?.name || categories.find(category => category._id === food.category)?.name || "—"}</td><td><strong>{money(food.price)}</strong></td><td><span className={food.isAvailable === false ? "status-pill status-cancelled" : "status-pill status-confirmed"}>{food.isAvailable === false ? "Archived" : "Available"}</span></td><td><div className="table-buttons"><button onClick={() => startEdit(food)} aria-label={"Edit " + food.name}><Pencil size={15} /></button>{food.isAvailable !== false && <button onClick={() => archive(food)} aria-label={"Archive " + food.name}><Archive size={15} /></button>}</div></td></tr>)}</tbody></table></div></div> : <div className="admin-panel panel-empty-state"><Utensils size={26} /><h3>No menu items found.</h3><p>Add your first dish to start building the customer menu.</p><button className="btn btn-dark" onClick={startCreate}><Plus size={16} /> Add a dish</button></div>}
      {open && <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setOpen(false); }}><div className="admin-modal"><div className="modal-heading"><div><span className="eyebrow">{editing ? "Make it just right" : "A new favourite"}</span><h2>{editing ? "Edit menu item" : "Add a dish"}</h2></div><button className="modal-close" onClick={() => setOpen(false)} aria-label="Close"><X size={19} /></button></div>
        <form className="admin-modal-form" onSubmit={submit}>
          <div className="form-field"><label>Dish name</label><input className="input-control" required minLength={2} value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} placeholder="e.g. Saffron chicken bowl" /></div>
          <div className="form-field"><label>Description</label><textarea className="input-control" required value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} placeholder="A little about the dish…" /></div>
          <div className="admin-form-two"><div className="form-field"><label>Price (PKR)</label><input className="input-control" type="number" min="0" step="1" required value={form.price} onChange={event => setForm({ ...form, price: event.target.value })} /></div><div className="form-field"><label>Preparation time (min)</label><input className="input-control" type="number" min="1" max="240" value={form.preparationTime} onChange={event => setForm({ ...form, preparationTime: event.target.value })} /></div></div>
          <div className="form-field"><label>Category</label><select className="input-control" required value={form.category} onChange={event => setForm({ ...form, category: event.target.value })}><option value="">Choose a category</option>{categories.filter(category => category.isActive !== false).map(category => <option key={category._id} value={category._id}>{category.name}</option>)}</select></div>
          <div className="form-field"><label>Image URL</label><div className="field-with-icon"><ImagePlus size={16} /><input className="input-control" type="url" required value={form.image} onChange={event => setForm({ ...form, image: event.target.value })} placeholder="https://…" /></div></div>
          <div className="checkbox-row"><label><input type="checkbox" checked={form.isAvailable} onChange={event => setForm({ ...form, isAvailable: event.target.checked })} /> Available to order</label><label><input type="checkbox" checked={form.isFeatured} onChange={event => setForm({ ...form, isFeatured: event.target.checked })} /> House favourite</label></div>
          {error && <div className="notice error">{error}</div>}
          <div className="modal-actions"><button type="button" className="btn btn-outline" onClick={() => setOpen(false)}>Cancel</button><button type="submit" className="btn btn-dark" disabled={saving}>{saving ? "Saving…" : editing ? "Save changes" : "Create dish"}</button></div>
        </form>
      </div></div>}
    </div>
  );
}
