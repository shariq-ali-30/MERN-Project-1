"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Clock3, Facebook, Instagram, MapPin, Phone } from "lucide-react";
import { api } from "@/lib/api";

export default function SiteFooter() {
  const [restaurant, setRestaurant] = useState(null);

  useEffect(() => {
    let active = true;
    api("/restaurant").then(result => {
      if (active) setRestaurant(result.restaurant || result.data || null);
    }).catch(() => {});
    return () => { active = false; };
  }, []);

  const address = restaurant?.address || "DHA Phase 6, Karachi, Pakistan";
  const phone = restaurant?.phone || "+92 300 123 4567";
  const hours = typeof restaurant?.openingHours === "string" ? restaurant.openingHours : "Daily · 12:00 pm – 11:00 pm";

  return (
    <footer className="df-site-footer">
      <div className="df-container df-footer-grid">
        <div className="df-footer-about">
          <Link className="df-footer-brand" href="/">
            <span className="df-brand-mark">S<span>&</span>S</span>
            <span>SAFFRON & STONE</span>
          </Link>
          <p>Good food brings people together. We make room for the little moments, the long conversations and one more bite.</p>
          <div className="df-social-links">
            <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram size={16} /></a>
            <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook"><Facebook size={16} /></a>
          </div>
        </div>
        <div className="df-footer-col">
          <h3>Explore</h3>
          <Link href="/menu">Our menu</Link>
          <Link href="/#story">Our story</Link>
          <Link href="/reserve">Book a table</Link>
          <Link href="/cart">Shopping bag</Link>
        </div>
        <div className="df-footer-col">
          <h3>Find us</h3>
          <p><MapPin size={14} /> {address}</p>
          <a href={"tel:" + phone.replace(/[^+\d]/g, "")}><Phone size={14} /> {phone}</a>
          <p><Clock3 size={14} /> {hours}</p>
        </div>
        <div className="df-footer-invite">
          <small>A seat at our table</small>
          <h3>Come as you are.<br />Stay a little longer.</h3>
          <Link href="/reserve">Make a reservation <ArrowUpRight size={15} /></Link>
        </div>
      </div>
      <div className="df-container df-footer-bottom">
        <span>© {new Date().getFullYear()} Saffron & Stone. All rights reserved.</span>
        <span>Made with care in Karachi, Pakistan.</span>
      </div>
    </footer>
  );
}
