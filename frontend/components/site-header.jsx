"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, X, ShoppingBag, UserRound, ChevronDown, LogOut, LayoutDashboard, CalendarDays } from "lucide-react";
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
  const { user, logout, loading } = useAuth();
  const { count } = useCart();

  const closeMenu = () => setMobileOpen(false);

  async function handleLogout() {
    await logout();
    setAccountOpen(false);
    router.push("/");
  }

  return (
    <header className="site-header">
      <div className="announcement-bar">
        <span>Thoughtful food. Unhurried moments.</span>
        <span className="announcement-right"><CalendarDays size={13} /> Open daily · 12:00 pm – 11:00 pm</span>
      </div>
      <div className="nav-wrap">
        <Link className="brand" href="/" aria-label="Saffron and Stone home" onClick={closeMenu}>
          <span className="brand-mark">S<span>&</span>S</span>
          <span className="brand-wordmark">SAFFRON <i>&</i> STONE<small>KITCHEN · KARACHI</small></span>
        </Link>

        <nav className="desktop-nav" aria-label="Main navigation">
          {navItems.map(item => (
            <Link key={item.href} href={item.href} className={pathname === item.href ? "nav-link active" : "nav-link"}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="nav-actions">
          <Link href="/cart" className="icon-link cart-link" aria-label={"Cart with " + count + " items"}>
            <ShoppingBag size={19} strokeWidth={1.7} />
            {count > 0 && <span className="cart-count">{count}</span>}
          </Link>
          {!loading && user ? (
            <div className="account-menu-wrap">
              <button className="account-trigger" onClick={() => setAccountOpen(value => !value)} aria-expanded={accountOpen}>
                <span className="avatar-dot">{(user.username || user.email || "G").slice(0, 1).toUpperCase()}</span>
                <span className="account-name">{user.username || "My account"}</span>
                <ChevronDown size={14} />
              </button>
              {accountOpen && (
                <div className="account-dropdown">
                  <div className="dropdown-user"><strong>{user.username}</strong><span>{user.email}</span></div>
                  <Link href="/account/orders" onClick={() => setAccountOpen(false)}>My orders</Link>
                  <Link href="/account/reservations" onClick={() => setAccountOpen(false)}>My reservations</Link>
                  {user.role === "admin" && <Link href="/admin" onClick={() => setAccountOpen(false)}><LayoutDashboard size={15} /> Admin dashboard</Link>}
                  <button onClick={handleLogout}><LogOut size={15} /> Sign out</button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/login" className="nav-signin"><UserRound size={16} /> Sign in</Link>
          )}
          <Link href="/menu" className="btn btn-dark nav-order">Order online <span>↗</span></Link>
          <button className="mobile-menu-button" onClick={() => setMobileOpen(value => !value)} aria-label={mobileOpen ? "Close menu" : "Open menu"}>
            {mobileOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mobile-nav">
          {navItems.map(item => <Link key={item.href} href={item.href} onClick={closeMenu}>{item.label}</Link>)}
          {user ? (
            <>
              <Link href="/account/orders" onClick={closeMenu}>My orders</Link>
              <Link href="/account/reservations" onClick={closeMenu}>My reservations</Link>
              {user.role === "admin" && <Link href="/admin" onClick={closeMenu}>Admin dashboard</Link>}
              <button onClick={() => { closeMenu(); handleLogout(); }}>Sign out</button>
            </>
          ) : <Link href="/login" onClick={closeMenu}>Sign in</Link>}
          <Link href="/cart" onClick={closeMenu}>Your bag ({count})</Link>
        </div>
      )}
    </header>
  );
}
