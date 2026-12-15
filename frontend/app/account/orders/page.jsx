"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ClipboardList, ArrowRight } from "lucide-react";
import PageHero from "@/components/page-hero";
import RequireAuth from "@/components/require-auth";
import { api, money, shortDate } from "@/lib/api";

const statusClass = status => "status-pill status-" + String(status || "pending").toLowerCase();

function OrdersContent() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  useEffect(() => {
    api("/orders/my-orders").then(result => setOrders(result.orders || [])).catch(err => setError(err.message)).finally(() => setLoading(false));
  }, []);
  async function cancelOrder(order) {
    if (!window.confirm("Cancel order " + order.orderNumber + "?")) return;
    setBusy(order._id); setError("");
    try {
      await api("/orders/" + order._id + "/cancel", { method: "PUT" });
      setOrders(current => current.map(item => item._id === order._id ? { ...item, status: "cancelled" } : item));
    } catch (err) { setError(err.message); }
    finally { setBusy(""); }
  }
  return <section className="container-shell page-body">
    {error && <div className="notice error">{error}</div>}
    {loading ? <div className="loading-line" /> : orders.length === 0 ? <div className="empty-state"><ClipboardList size={30} /><h3>No orders just yet.</h3><p>Your next favourite meal is waiting to be discovered.</p><Link href="/menu" className="btn btn-dark">Explore the menu <ArrowRight size={15} /></Link></div> :
      <div className="account-table-wrap"><div className="account-table-heading"><h2>Your order history</h2><span>{orders.length} orders</span></div><div className="responsive-table"><table className="data-table"><thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th><th>Action</th></tr></thead><tbody>{orders.map(order => <tr key={order._id}><td><strong>{order.orderNumber}</strong></td><td>{shortDate(order.createdAt)}</td><td>{order.totalItems} items</td><td>{money(order.totalAmount)}</td><td><span className={statusClass(order.status)}>{order.status}</span></td><td>{["pending","confirmed"].includes(order.status) ? <button className="table-action danger-link" disabled={busy === order._id} onClick={() => cancelOrder(order)}>{busy === order._id ? "Cancelling…" : "Cancel"}</button> : "—"}</td></tr>)}</tbody></table></div></div>
    }
  </section>;
}

export default function OrdersPage() {
  return <><PageHero eyebrow="A little history" title={<>Your orders,<br /><em>all in one place.</em></>} description="See what&apos;s been cooking and follow along as your order makes its way to you." /><RequireAuth><OrdersContent /></RequireAuth></>;
}
