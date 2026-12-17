"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CalendarDays, ChevronDown, ClipboardList, LayoutDashboard, LogOut, Menu, ShoppingBag, UserCircle, UserRound, X } from "lucide-react";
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
  const workspaceHref = user?.role === "admin" ? "/admin" : "/admin/orders";
  const workspaceLabel = user?.role === "admin" ? "Admin workspace" : "Team workspace";

  function closeMenus() {
    setMobileOpen(false);
    setAccountOpen(false);
  }

  useEffect(() => {
    function closeOnEscape(event) {
      if (event.key === "Escape") closeMenus();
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

  useEffect(() => {
    setMobileOpen(false);
    setAccountOpen(false);
  }, [pathname]);

  async function handleLogout() {
    await logout();
    closeMenus();
    router.push("/");
  }

  const isActive = href => href === "/" ? pathname === "/" : href === "/#story" ? false : pathname === href || pathname.startsWith(href + "/");

  return (
    <header className="df-site-header">
      <div className="df-topline">
        <span>Thoughtful food. Unhurried moments.</span>
        <span className="df-topline-right"><CalendarDays size={12} /> Open daily · 12:00 pm – 11:00 pm</span>
      </div>
      <div className="df-nav-wrap">
        <Link className="df-brand" href="/" aria-label="Saffron and Stone home" onClick={closeMenus}>
          <span className="df-brand-mark">S<span>&</span>S</span>
          <span className="df-brand-name">SAFFRON <i>&</i> STONE<small>KITCHEN · KARACHI</small></span>
        </Link>

        <nav className="df-desktop-nav" aria-label="Main navigation">
          {navItems.map(item => <Link key={item.href} href={item.href} className={isActive(item.href) ? "df-nav-link active" : "df-nav-link"}>{item.label}</Link>)}
        </nav>

        <div className="df-nav-actions">
          <Link href="/cart" className="df-icon-btn" aria-label={"Shopping bag with " + count + " items"}>
            <ShoppingBag size={18} />
            {count > 0 && <span className="df-cart-count">{count > 99 ? "99+" : count}</span>}
          </Link>
          {!loading && user ? (
            <div className="df-account-wrap" ref={accountRef}>
              <button className="df-account-trigger" type="button" onClick={() => setAccountOpen(value => !value)} aria-expanded={accountOpen} aria-haspopup="true">
                <span className="df-avatar">{(user.username || user.email || "G").slice(0, 1).toUpperCase()}</span>
                <span className="df-account-name">{user.username || "My account"}</span>
                <ChevronDown size={13} />
              </button>
              {accountOpen && (
                <div className="df-account-menu">
                  <div><strong>{user.username || "My account"}</strong><span>{user.email}</span></div>
                  <Link href="/account" onClick={closeMenus}><UserCircle size={15} /> My profile</Link>
                  <Link href="/account/orders" onClick={closeMenus}><ClipboardList size={15} /> My orders</Link>
                  <Link href="/account/reservations" onClick={closeMenus}><CalendarDays size={15} /> My reservations</Link>
                  {isWorkspaceUser && <Link href={workspaceHref} onClick={closeMenus}><LayoutDashboard size={15} /> {workspaceLabel}</Link>}
                  <button type="button" onClick={handleLogout}><LogOut size={15} /> Sign out</button>
                </div>
              )}
            </div>
          ) : (
            !loading && <Link href="/login" className="df-text-link"><UserRound size={15} /> Sign in</Link>
          )}
          <Link href="/menu" className="df-btn df-btn-primary df-header-cta">Order online <span>↗</span></Link>
          <button className="df-mobile-toggle" type="button" onClick={() => setMobileOpen(value => !value)} aria-label={mobileOpen ? "Close menu" : "Open menu"} aria-expanded={mobileOpen} aria-controls="df-mobile-navigation">
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="df-mobile-nav" id="df-mobile-navigation" aria-label="Mobile navigation">
          {navItems.map(item => <Link key={item.href} href={item.href} onClick={closeMenus}>{item.label}<span>↗</span></Link>)}
          {user ? (
            <>
              <Link href="/account" onClick={closeMenus}>My profile<span>↗</span></Link>
              <Link href="/account/orders" onClick={closeMenus}>My orders<span>↗</span></Link>
              <Link href="/account/reservations" onClick={closeMenus}>My reservations<span>↗</span></Link>
              {isWorkspaceUser && <Link href={workspaceHref} onClick={closeMenus}>{workspaceLabel}<span>↗</span></Link>}
              <button type="button" onClick={handleLogout}>Sign out<span>↗</span></button>
            </>
          ) : <Link href="/login" onClick={closeMenus}>Sign in<span>↗</span></Link>}
          <Link href="/cart" onClick={closeMenus}>Shopping bag ({count})<span>↗</span></Link>
        </nav>
      )}
    </header>
  );
}
