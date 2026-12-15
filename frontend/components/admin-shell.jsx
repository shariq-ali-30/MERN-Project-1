"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Utensils, ListTree, ClipboardList, CalendarDays, Users, Store, ExternalLink, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";
import RequireAuth from "@/components/require-auth";
import { useAuth } from "@/components/providers";

const links = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ClipboardList },
  { href: "/admin/foods", label: "Food menu", icon: Utensils },
  { href: "/admin/categories", label: "Categories", icon: ListTree },
  { href: "/admin/reservations", label: "Reservations", icon: CalendarDays },
  { href: "/admin/users", label: "Customers & staff", icon: Users },
  { href: "/admin/restaurant", label: "Restaurant profile", icon: Store },
];

export default function AdminShell({ children, title = "Workspace" }) {
  const pathname = usePathname();
  const pageTitle = title || links.find(item => item.href === pathname)?.label || (pathname.startsWith("/admin/") ? "Workspace" : "Overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();

  return (
    <RequireAuth admin>
      <div className="admin-layout">
        <aside className={mobileOpen ? "admin-sidebar open" : "admin-sidebar"}>
          <Link href="/admin" className="admin-brand"><span className="brand-mark">S<span>&</span>S</span><span>SAFFRON & STONE<small>ADMIN WORKSPACE</small></span></Link>
          <div className="admin-side-label">MANAGE</div>
          <nav className="admin-side-nav">
            {links.map(item => {
              const Icon = item.icon;
              const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
              return <Link key={item.href} href={item.href} className={active ? "admin-side-link active" : "admin-side-link"} onClick={() => setMobileOpen(false)}><Icon size={17} strokeWidth={1.8} />{item.label}</Link>;
            })}
          </nav>
          <div className="admin-sidebar-bottom">
            <Link href="/" className="admin-side-link"><ExternalLink size={16} /> View website</Link>
            <button className="admin-side-link" onClick={logout}><LogOut size={16} /> Sign out</button>
            <div className="admin-user"><span className="admin-user-avatar">{(user?.username || "A").slice(0, 1).toUpperCase()}</span><div><strong>{user?.username}</strong><small>Administrator</small></div></div>
          </div>
        </aside>
        <div className="admin-main">
          <header className="admin-topbar">
            <button className="admin-mobile-toggle" onClick={() => setMobileOpen(value => !value)} aria-label="Toggle admin navigation">{mobileOpen ? <X size={20} /> : <Menu size={20} />}</button>
            <div><span className="admin-breadcrumb">Workspace /</span> <strong>{pageTitle}</strong></div>
            <Link href="/" className="admin-view-site">View website <ExternalLink size={14} /></Link>
          </header>
          <div className="admin-content">{children}</div>
        </div>
      </div>
    </RequireAuth>
  );
}
