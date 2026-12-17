"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Utensils, ListTree, ClipboardList, CalendarDays, Users, Store, ExternalLink, LogOut, Menu, X } from "lucide-react";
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

const staffPaths = ["/admin/orders", "/admin/reservations"];

export default function AdminShell({ children, title = "" }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout, isAdmin } = useAuth();
  const isStaffOnly = user?.role === "staff";
  const allowedForStaff = staffPaths.some(path => pathname === path || pathname.startsWith(path + "/"));
  const visibleLinks = isAdmin ? links : links.filter(item => staffPaths.includes(item.href));
  const pageTitle = title || links.find(item => item.href === pathname)?.label || "Workspace";

  useEffect(() => {
    if (isStaffOnly && !allowedForStaff) router.replace("/admin/orders");
  }, [isStaffOnly, allowedForStaff, router]);

  useEffect(() => {
    if (!mobileOpen) return;
    function closeOnEscape(event) {
      if (event.key === "Escape") setMobileOpen(false);
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [mobileOpen]);

  async function handleLogout() {
    await logout();
    setMobileOpen(false);
    router.push("/");
  }

  return (
    <RequireAuth staff>
      <div className="admin-layout">
        {mobileOpen && <button type="button" className="admin-sidebar-backdrop" aria-label="Close workspace navigation" onClick={() => setMobileOpen(false)} />}
        <aside className={mobileOpen ? "admin-sidebar open" : "admin-sidebar"} aria-label="Workspace navigation">
          <Link href="/admin" className="admin-brand" onClick={() => setMobileOpen(false)}>
            <span className="brand-mark">S<span>&</span>S</span>
            <span>SAFFRON & STONE<small>{isAdmin ? "ADMIN WORKSPACE" : "TEAM WORKSPACE"}</small></span>
          </Link>
          <div className="admin-side-label">WORKSPACE</div>
          <nav className="admin-side-nav">
            {visibleLinks.map(item => {
              const Icon = item.icon;
              const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href + "/"));
              return <Link key={item.href} href={item.href} className={active ? "admin-side-link active" : "admin-side-link"} onClick={() => setMobileOpen(false)}><Icon size={17} strokeWidth={1.8} />{item.label}</Link>;
            })}
          </nav>
          <div className="admin-sidebar-bottom">
            <Link href="/" className="admin-side-link"><ExternalLink size={16} /> View website</Link>
            <button className="admin-side-link" onClick={handleLogout}><LogOut size={16} /> Sign out</button>
            <div className="admin-user">
              <span className="admin-user-avatar">{(user?.username || "A").slice(0, 1).toUpperCase()}</span>
              <div><strong>{user?.username}</strong><small>{isAdmin ? "Administrator" : "Restaurant team"}</small></div>
            </div>
          </div>
        </aside>
        <div className="admin-main">
          <header className="admin-topbar">
            <button className="admin-mobile-toggle" onClick={() => setMobileOpen(value => !value)} aria-label={mobileOpen ? "Close workspace navigation" : "Open workspace navigation"} aria-expanded={mobileOpen}>
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div><span className="admin-breadcrumb">Workspace /</span> <strong>{pageTitle}</strong></div>
            <Link href="/" className="admin-view-site">View website <ExternalLink size={14} /></Link>
          </header>
          <div className="admin-content">
            {isStaffOnly && !allowedForStaff ? (
              <div className="empty-state"><h3>Opening your team workspace</h3><p>Taking you to the orders and reservations assigned to the restaurant team.</p></div>
            ) : children}
          </div>
        </div>
      </div>
    </RequireAuth>
  );
}