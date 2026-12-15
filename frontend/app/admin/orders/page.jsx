"use client";

import { useEffect, useState } from "react";
import { Search, ClipboardList, ChevronDown } from "lucide-react";
import { api, money, shortDate } from "@/lib/api";

const nextStatuses = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["preparing", "cancelled"],
  preparing: ["ready"],
  ready: ["delivered"],
  delivered: [],
  cancelled: [],
};
const statusClass = status => "status-pill status-" + String(status || "pending").toLowerCase();

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [busy, setBusy] = useState("");

  async function load(showLoading = true) {
    if (showLoading) setLoading(true);
    try { const result = await api("/orders?limit=100"); setOrders(result.orders || []); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { Promise.resolve().then(() => load(false)); }, []);

  async function updateStatus(order, status) {
    setBusy(order._id); setError("");
    try {
      const result = await api("/orders/" + order._id + "/status", { method: "PUT", body: JSON.stringify({ status }) });
      setOrders(current => current.map(item => item._id === order._id ? result.order : item));
    } catch (err) { setError(err.message); }
    finally { setBusy(""); }
  }

  async function updatePayment(order, paymentStatus) {
    setBusy(order._id); setError("");
    try {
      const result = await api("/orders/" + order._id + "/payment", { method: "PUT", body: JSON.stringify({ paymentStatus }) });
      setOrders(current => current.map(item => item._id === order._id ? result.order : item));
    } catch (err) { setError(err.message); }
    finally { setBusy(""); }
  }

  const visible = orders.filter(order => {
    const query = search.toLowerCase();
    const matchSearch = (order.orderNumber + " " + (order.user?.username || "") + " " + (order.user?.email || "")).toLowerCase().includes(query);
    return matchSearch && (filter === "all" || order.status === filter);
  });

  return <div className="admin-page">
    <div className="admin-page-heading"><div><span className="eyebrow">From the table to the kitchen</span><h1>Orders</h1><p>Stay on top of every order and keep guests in the loop.</p></div><div className="heading-count"><strong>{orders.length}</strong><span>Total orders</span></div></div>
    {error && <div className="notice error admin-notice">{error}</div>}
    <div className="admin-toolbar"><label className="admin-search"><Search size={16} /><input placeholder="Search order or customer…" value={search} onChange={event => setSearch(event.target.value)} /></label><select className="admin-filter-select" value={filter} onChange={event => setFilter(event.target.value)}><option value="all">All statuses</option>{Object.keys(nextStatuses).map(status => <option key={status} value={status}>{status}</option>)}</select><span>{visible.length} orders</span></div>
    {loading ? <div className="admin-panel"><div className="loading-line" /></div> : visible.length ? <div className="admin-panel"><div className="responsive-table"><table className="data-table order-admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Placed</th><th>Amount</th><th>Payment</th><th>Status</th></tr></thead><tbody>{visible.map(order => <tr key={order._id}><td><strong>{order.orderNumber}</strong><small className="table-subline">{order.totalItems} items · {order.fulfillmentMethod}</small><details className="order-details"><summary>View items <ChevronDown size={13} /></summary><div>{order.items?.map((item, index) => <p key={index}>{item.quantity} × {item.name} <strong>{money(item.price * item.quantity)}</strong></p>)}</div></details></td><td><strong>{order.user?.username || "Customer"}</strong><small className="table-subline">{order.contactPhone}</small></td><td>{shortDate(order.createdAt)}</td><td><strong>{money(order.totalAmount)}</strong></td><td><select className="table-select" value={order.paymentStatus} disabled={busy === order._id} onChange={event => updatePayment(order, event.target.value)}><option value="pending">Pending</option><option value="paid">Paid</option><option value="refunded">Refunded</option></select></td><td><div className="order-status-cell"><span className={statusClass(order.status)}>{order.status}</span>{nextStatuses[order.status]?.length > 0 && <select className="table-select" value="" disabled={busy === order._id} onChange={event => event.target.value && updateStatus(order, event.target.value)}><option value="">Update</option>{nextStatuses[order.status].map(status => <option value={status} key={status}>{status}</option>)}</select>}</div></td></tr>)}</tbody></table></div></div> : <div className="admin-panel panel-empty-state"><ClipboardList size={26} /><h3>No orders found.</h3><p>New customer orders will show up here as soon as they are placed.</p></div>}
  </div>;
}
