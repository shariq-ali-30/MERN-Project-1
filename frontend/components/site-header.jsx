"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X, ShoppingBag, UserRound, ChevronDown, LogOut, LayoutDashboard, CalendarDays, ClipboardList, UserCircle } from "lucide-react";
import { useAuth, useCart } from "@/components/providers";

const navItems = [
  { label: "Home", href: "/" },
  { label: "Our menu", href: "/menu" },
  { label: "Our story", href: "/#story" },
  { label: "Reservations", href: "/reserve" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef(null);
  const { user, logout, loading } = useAuth();
  const { count } = useCart();
  const isWorkspaceUser = user?.role === "admin" || user?.role === "staff";

  function closeMenus() {
    setMobileOpen(false);
    setAccountOpen(false);
  }

  useEffect(() => {
    function closeOnEscape(event) {
      if (event.key === "Escape") { setMobileOpen(false); setAccountOpen(false); }
    }
    function closeOnOutsideClick(event) {
      if (accountRef.current && !accountRef.current.contains(event.target)) setAccountOpen(false);
    }
    document.addEventListener("keydown", closeOnEscape);
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("pointerdown", closeOnOutsideClick);
    };
  }, []);

  async function handleLogout() {
    await logout();
    closeMenus();
    router.push("/");
  }

  const workspaceHref = user?.role === "admin" ? "/admin" : "/admin/orders";
  const workspaceLabel = user?.role === "admin" ? "Admin workspace" : "Team workspace";

  return (
    <header className="site-header">
      <div className="announcement-bar">
        <span>Thoughtful food. Unhurried moments.</span>
        <span className="announcement-right"><CalendarDays size={13} aria-hidden="true" /> Open daily · 12:00 pm – 11:00 pm</span>
      </div>
      <div className="nav-wrap">
        <Link className="brand" href="/" aria-label="Saffron and Stone home" onClick={closeMenus}>
          <span className="brand-mark">S<span>&</span>S</span>
          <span className="brand-wordmark">SAFFRON <i>&</i> STONE<small>KITCHEN · KARACHI</small></span>
        </Link>

        <nav className="desktop-nav" aria-label="Main navigation">
          {navItems.map(item => {
            const active = item.href === "/" ? pathname === "/" : item.href === "/#story" ? false : pathname === item.href || pathname.startsWith(item.href + "/");
            return <Link key={item.href} href={item.href} className={active ? "nav-link active" : "nav-link"}>{item.label}</Link>;
          })}
        </nav>

        <div className="nav-actions">
          <Link href="/cart" className="icon-link cart-link" aria-label={"Cart with " + count + " items"}>
            <ShoppingBag size={19} strokeWidth={1.7} />
            {count > 0 && <span className="cart-count">{count}</span>}
          </Link>
          {!loading && user ? (
            <div className="account-menu-wrap" ref={accountRef}>
              <button className="account-trigger" type="button" onClick={() => setAccountOpen(value => !value)} aria-expanded={accountOpen} aria-haspopup="true">
                <span className="avatar-dot">{(user.username || user.email || "G").slice(0, 1).toUpperCase()}</span>
                <span className="account-name">{user.username || "My account"}</span>
                <ChevronDown size={14} />
              </button>
              {accountOpen && (
                <div className="account-dropdown">
                  <div className="dropdown-user"><strong>{user.username}</strong><span>{user.email}</span></div>
                  <Link href="/account" onClick={closeMenus}><UserCircle size={15} /> My profile</Link>
                  <Link href="/account/orders" onClick={closeMenus}><ClipboardList size={15} /> My orders</Link>
                  <Link href="/account/reservations" onClick={closeMenus}><CalendarDays size={15} /> My reservations</Link>
                  {isWorkspaceUser && <Link href={workspaceHref} onClick={closeMenus}><LayoutDashboard size={15} /> {workspaceLabel}</Link>}
                  <button type="button" onClick={handleLogout}><LogOut size={15} /> Sign out</button>
                </div>
              )}
            </div>
          ) : (
            !loading && <Link href="/login" className="nav-signin"><UserRound size={16} /> Sign in</Link>
          )}
          <Link href="/menu" className="btn btn-dark nav-order">Order online <span>↗</span></Link>
          <button className="mobile-menu-button" type="button" onClick={() => setMobileOpen(value => !value)} aria-label={mobileOpen ? "Close menu" : "Open menu"} aria-expanded={mobileOpen} aria-controls="mobile-navigation">
            {mobileOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="mobile-nav" id="mobile-navigation" aria-label="Mobile navigation">
          {navItems.map(item => <Link key={item.href} href={item.href} onClick={closeMenus}>{item.label}</Link>)}
          {user ? (
            <>
              <Link href="/account" onClick={closeMenus}>My profile</Link>
              <Link href="/account/orders" onClick={closeMenus}>My orders</Link>
              <Link href="/account/reservations" onClick={closeMenus}>My reservations</Link>
              {isWorkspaceUser && <Link href={workspaceHref} onClick={closeMenus}>{workspaceLabel}</Link>}
              <button type="button" onClick={handleLogout}>Sign out</button>
            </>
          ) : <Link href="/login" onClick={closeMenus}>Sign in</Link>}
          <Link href="/cart" onClick={closeMenus}>Your bag ({count})</Link>
        </nav>
      )}
    </header>
  );
}