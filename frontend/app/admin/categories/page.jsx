"use client";

import Image from "next/image";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, ImagePlus, ListTree } from "lucide-react";
import { api } from "@/lib/api";

const blank = { name: "", description: "", image: "" };

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function load(showLoading = true) {
    if (showLoading) setLoading(true);
    try { const result = await api("/categories/admin/all"); setCategories(result.categories || []); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { Promise.resolve().then(() => load(false)); }, []);

  function edit(category) {
    setEditing(category._id);
    setForm({ name: category.name, description: category.description, image: category.image });
    setOpen(true); setError("");
  }
  function create() { setEditing(null); setForm(blank); setOpen(true); setError(""); }

  async function submit(event) {
    event.preventDefault(); setSaving(true); setError("");
    try {
      await api(editing ? "/categories/" + editing : "/categories", { method: editing ? "PUT" : "POST", body: JSON.stringify(form) });
      setOpen(false); setSuccess(editing ? "Category updated." : "Category created."); await load();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  async function remove(category) {
    if (!window.confirm("Delete the " + category.name + " category? Categories with food items cannot be deleted.")) return;
    try { await api("/categories/" + category._id, { method: "DELETE" }); setSuccess("Category deleted."); await load(); }
    catch (err) { setError(err.message); }
  }

  async function toggle(category) {
    try {
      await api("/categories/" + category._id, { method: "PUT", body: JSON.stringify({ isActive: category.isActive === false }) });
      await load();
    } catch (err) { setError(err.message); }
  }

  return <div className="admin-page">
    <div className="admin-page-heading"><div><span className="eyebrow">Organise the menu</span><h1>Categories</h1><p>Give guests an easy way to find something they will love.</p></div><button className="btn btn-dark" onClick={create}><Plus size={16} /> Add category</button></div>
    {error && <div className="notice error admin-notice">{error}</div>}{success && <div className="notice success admin-notice">{success}</div>}
    {loading ? <div className="admin-panel"><div className="loading-line" /></div> : categories.length ? <div className="category-admin-grid">{categories.map(category => <article className={category.isActive === false ? "category-admin-card inactive" : "category-admin-card"} key={category._id}><div className="category-admin-image">{category.image ? <Image src={category.image} alt={category.name} fill sizes="126px" unoptimized /> : <ListTree size={24} />}</div><div className="category-admin-info"><span className="eyebrow">{category.isActive === false ? "Hidden" : "On the menu"}</span><h3>{category.name}</h3><p>{category.description}</p><div className="category-admin-actions"><button className="table-action" onClick={() => edit(category)}><Pencil size={14} /> Edit</button><button className="table-action" onClick={() => toggle(category)}>{category.isActive === false ? "Make visible" : "Hide category"}</button><button className="table-action danger-link" onClick={() => remove(category)}><Trash2 size={14} /> Delete</button></div></div></article>)}</div> : <div className="admin-panel panel-empty-state"><ListTree size={26} /><h3>No categories yet.</h3><p>Create your first category to organise the menu.</p><button className="btn btn-dark" onClick={create}><Plus size={16} /> Add category</button></div>}
    {open && <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setOpen(false); }}><div className="admin-modal compact-modal"><div className="modal-heading"><div><span className="eyebrow">Menu organisation</span><h2>{editing ? "Edit category" : "New category"}</h2></div><button className="modal-close" onClick={() => setOpen(false)}><X size={19} /></button></div><form className="admin-modal-form" onSubmit={submit}><div className="form-field"><label>Category name</label><input className="input-control" required minLength={2} value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} placeholder="e.g. From the grill" /></div><div className="form-field"><label>Description</label><textarea className="input-control" required value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} /></div><div className="form-field"><label>Image URL</label><div className="field-with-icon"><ImagePlus size={16} /><input className="input-control" type="url" required value={form.image} onChange={event => setForm({ ...form, image: event.target.value })} placeholder="https://…" /></div></div>{error && <div className="notice error">{error}</div>}<div className="modal-actions"><button type="button" className="btn btn-outline" onClick={() => setOpen(false)}>Cancel</button><button className="btn btn-dark" disabled={saving}>{saving ? "Saving…" : "Save category"}</button></div></form></div></div>}
  </div>;
}
