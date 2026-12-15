"use client";

import { useEffect, useState } from "react";
import { Search, Users, UserX } from "lucide-react";
import { api, shortDate } from "@/lib/api";

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  async function load(showLoading = true) {
    if (showLoading) setLoading(true);
    try { const result = await api("/users?limit=100"); setUsers(result.users || []); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { Promise.resolve().then(() => load(false)); }, []);

  async function changeRole(user, role) {
    setBusy(user._id); setError("");
    try {
      await api("/users/" + user._id + "/role", { method: "PATCH", body: JSON.stringify({ role }) });
      setUsers(current => current.map(item => item._id === user._id ? { ...item, role } : item));
    } catch (err) { setError(err.message); }
    finally { setBusy(""); }
  }

  async function deactivate(user) {
    if (!window.confirm("Deactivate " + user.username + "? They will no longer be able to sign in.")) return;
    setBusy(user._id); setError("");
    try {
      await api("/users/" + user._id, { method: "DELETE" });
      setUsers(current => current.map(item => item._id === user._id ? { ...item, isActive: false } : item));
    } catch (err) { setError(err.message); }
    finally { setBusy(""); }
  }

  const filtered = users.filter(user => {
    const query = (user.username + " " + user.email).toLowerCase();
    return query.includes(search.toLowerCase()) && (roleFilter === "all" || user.role === roleFilter);
  });

  return <div className="admin-page">
    <div className="admin-page-heading"><div><span className="eyebrow">The people around your table</span><h1>Customers & staff</h1><p>View registered accounts and manage team access.</p></div><div className="heading-count"><strong>{users.length}</strong><span>Accounts</span></div></div>
    {error && <div className="notice error admin-notice">{error}</div>}
    <div className="admin-toolbar"><label className="admin-search"><Search size={16} /><input placeholder="Search by name or email…" value={search} onChange={event => setSearch(event.target.value)} /></label><select className="admin-filter-select" value={roleFilter} onChange={event => setRoleFilter(event.target.value)}><option value="all">All roles</option><option value="user">Customer</option><option value="staff">Staff</option><option value="admin">Admin</option></select><span>{filtered.length} accounts</span></div>
    {loading ? <div className="admin-panel"><div className="loading-line" /></div> : filtered.length ? <div className="admin-panel"><div className="responsive-table"><table className="data-table"><thead><tr><th>Account</th><th>Joined</th><th>Email status</th><th>Role</th><th>Account status</th><th>Action</th></tr></thead><tbody>{filtered.map(user => <tr key={user._id}><td><div className="user-table-cell"><span className="user-table-avatar">{(user.username || "U").slice(0,1).toUpperCase()}</span><span><strong>{user.username}</strong><small>{user.email}</small></span></div></td><td>{shortDate(user.createdAt)}</td><td><span className={user.emailVerified ? "status-pill status-confirmed" : "status-pill status-pending"}>{user.emailVerified ? "Verified" : "Unverified"}</span></td><td><select className="table-select" value={user.role} disabled={busy === user._id || user.isActive === false} onChange={event => changeRole(user, event.target.value)}><option value="user">Customer</option><option value="staff">Staff</option><option value="admin">Admin</option></select></td><td><span className={user.isActive === false ? "status-pill status-cancelled" : "status-pill status-confirmed"}>{user.isActive === false ? "Inactive" : "Active"}</span></td><td>{user.isActive !== false ? <button className="table-action danger-link" disabled={busy === user._id} onClick={() => deactivate(user)}><UserX size={14} /> Deactivate</button> : <span className="table-subline">—</span>}</td></tr>)}</tbody></table></div></div> : <div className="admin-panel panel-empty-state"><Users size={26} /><h3>No accounts found.</h3><p>Try a different search or role filter.</p></div>}
  </div>;
}
