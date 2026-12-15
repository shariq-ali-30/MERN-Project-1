"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, ClipboardList, Users, Wallet, Utensils, CalendarDays, Plus, ArrowRight } from "lucide-react";
import { api, money, shortDate } from "@/lib/api";

const quickLinks = [
  { href: "/admin/foods", label: "Add a dish", icon: Utensils, note: "Update your menu" },
  { href: "/admin/orders", label: "View orders", icon: ClipboardList, note: "Keep the kitchen moving" },
  { href: "/admin/reservations", label: "Reservations", icon: CalendarDays, note: "Prepare for guests" },
];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [topFoods, setTopFoods] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      api("/dashboard/stats"),
      api("/dashboard/recent-orders?limit=6"),
      api("/dashboard/top-foods?limit=5"),
      api("/dashboard/sales?days=7"),
    ]).then(([statResult, orderResult, foodResult, salesResult]) => {
      setStats(statResult.stats);
      setOrders(orderResult.orders || []);
      setTopFoods(foodResult.foods || []);
      setSales(salesResult.sales || []);
    }).catch(err => setError(err.message)).finally(() => setLoading(false));
  }, []);

  const maxSales = Math.max(1, ...sales.map(item => Number(item.revenue) || 0));
  const metrics = [
    { label: "Total revenue", value: money(stats?.totalRevenue || 0), note: "Paid orders only", icon: Wallet },
    { label: "Orders today", value: stats?.todayOrders ?? 0, note: (stats?.pendingOrders || 0) + " need attention", icon: ClipboardList },
    { label: "Customers", value: stats?.totalCustomers ?? 0, note: "Registered accounts", icon: Users },
    { label: "Active menu items", value: stats?.totalFoods ?? 0, note: (stats?.totalCategories || 0) + " menu categories", icon: Utensils },
  ];

  return (
    <div className="admin-page">
      <div className="admin-page-heading"><div><span className="eyebrow">Today · Your restaurant at a glance</span><h1>Good afternoon.</h1><p>Here is what is happening around your table today.</p></div><Link href="/admin/foods" className="btn btn-dark"><Plus size={16} /> Add a menu item</Link></div>
      {error && <div className="notice error admin-notice">{error}</div>}
      {loading ? <div className="admin-metric-grid">{[1,2,3,4].map(item => <div className="admin-metric-card" key={item}><div className="loading-line" /></div>)}</div> : <>
        <div className="admin-metric-grid">{metrics.map(metric => { const Icon = metric.icon; return <article className="admin-metric-card" key={metric.label}><div className="metric-card-top"><span>{metric.label}</span><Icon size={18} /></div><strong>{metric.value}</strong><small>{metric.note}</small></article>; })}</div>
        <div className="admin-main-grid">
          <section className="admin-panel sales-panel"><div className="admin-panel-heading"><div><span className="eyebrow">The week so far</span><h2>Sales overview</h2></div><span className="admin-period">Last 7 days</span></div><div className="sales-chart">{sales.length ? sales.map(item => <div className="sales-bar-column" key={item._id}><div className="sales-bar-value">{money(item.revenue)}</div><div className="sales-bar-track"><div className="sales-bar" style={{ height: Math.max(4, (Number(item.revenue) / maxSales) * 100) + "%" }} /></div><small>{new Date(item._id + "T00:00:00").toLocaleDateString("en-PK", { weekday: "short" })}</small></div>) : <div className="chart-empty">Sales activity will appear here once paid orders come in.</div>}</div><div className="sales-chart-footer"><span>Today&apos;s revenue</span><strong>{money(stats?.todayRevenue || 0)}</strong></div></section>
          <section className="admin-panel quick-panel"><div className="admin-panel-heading"><div><span className="eyebrow">Shortcuts</span><h2>Keep things moving</h2></div></div>{quickLinks.map(item => { const Icon = item.icon; return <Link href={item.href} className="quick-link" key={item.href}><span className="quick-icon"><Icon size={18} /></span><span><strong>{item.label}</strong><small>{item.note}</small></span><ArrowUpRight size={16} /></Link>; })}<div className="quick-reservations"><CalendarDays size={19} /><span><small>Active reservations</small><strong>{stats?.activeReservations || 0}</strong></span></div></section>
        </div>
        <div className="admin-lower-grid">
          <section className="admin-panel"><div className="admin-panel-heading"><div><span className="eyebrow">Fresh off the pass</span><h2>Recent orders</h2></div><Link href="/admin/orders" className="panel-link">All orders <ArrowRight size={14} /></Link></div>{orders.length ? <div className="recent-order-list">{orders.map(order => <div className="recent-order-row" key={order._id}><div className="recent-order-id"><strong>{order.orderNumber}</strong><small>{order.user?.username || "Customer"} · {shortDate(order.createdAt)}</small></div><strong>{money(order.totalAmount)}</strong><span className={"status-pill status-" + order.status}>{order.status}</span></div>)}</div> : <p className="panel-empty">New orders will appear here.</p>}</section>
          <section className="admin-panel"><div className="admin-panel-heading"><div><span className="eyebrow">Guest favourites</span><h2>Top dishes</h2></div><Link href="/admin/foods" className="panel-link">Menu <ArrowRight size={14} /></Link></div>{topFoods.length ? <div className="top-food-list">{topFoods.map((food, index) => <div className="top-food-row" key={food._id || food.name}><span className="top-food-rank">0{index + 1}</span><div><strong>{food.name}</strong><small>{food.quantitySold} ordered</small></div><b>{money(food.revenue)}</b></div>)}</div> : <p className="panel-empty">Your best-loved dishes will show here.</p>}</section>
        </div>
      </>}
    </div>
  );
}
