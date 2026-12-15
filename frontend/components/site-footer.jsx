"use client";

import Link from "next/link";
import { Instagram, Facebook, MapPin, Phone, Clock3, ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function SiteFooter() {
  const [restaurant, setRestaurant] = useState(null);
  useEffect(() => { api("/restaurant").then(result => setRestaurant(result.restaurant || result.data || null)).catch(() => {}); }, []);
  const address = restaurant?.address || "DHA Phase 6, Karachi, Pakistan";
  const phone = restaurant?.phone || "+92 300 123 4567";
  const hours = typeof restaurant?.openingHours === "string" ? restaurant.openingHours : "Daily, 12 pm – 11 pm";
  return (
    <footer className="site-footer">
      <div className="footer-top container-shell">
        <div className="footer-brand-block">
          <Link className="footer-brand" href="/"><span className="brand-mark footer-mark">S<span>&</span>S</span><span>SAFFRON <i>&</i> STONE</span></Link>
          <p>Good food brings us together. We make room for the little moments, the long conversations and one more bite.</p>
          <div className="social-links">
            <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram size={18} /></a>
            <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook"><Facebook size={18} /></a>
          </div>
        </div>
        <div className="footer-column"><h4>Explore</h4><Link href="/menu">Our menu</Link><Link href="/#story">Our story</Link><Link href="/reserve">Book a table</Link><Link href="/cart">Your bag</Link></div>
        <div className="footer-column"><h4>Find us</h4><p><MapPin size={15} /> {address}</p><p><Phone size={15} /> {phone}</p><p><Clock3 size={15} /> {hours}</p></div>
        <div className="footer-note"><span className="eyebrow eyebrow-light">A seat at our table</span><h3>Come hungry.<br />Leave happy.</h3><Link href="/reserve" className="footer-reserve">Make a reservation <ArrowUpRight size={16} /></Link></div>
      </div>
      <div className="footer-bottom container-shell"><span>© {new Date().getFullYear()} Saffron & Stone. All rights reserved.</span><span>Made with care in Karachi.</span></div>
    </footer>
  );
}
