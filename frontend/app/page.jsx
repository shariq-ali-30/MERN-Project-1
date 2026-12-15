import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Leaf, HeartHandshake, Clock3, Star } from "lucide-react";
import FeaturedMenu from "@/components/featured-menu";

export default function HomePage() {
  return (
    <>
      <section className="home-hero">
        <div className="container-shell home-hero-grid">
          <div className="home-hero-copy">
            <span className="eyebrow">A neighbourhood table, with a little more soul</span>
            <h1 className="serif">A little more<br /><em>around the table.</em></h1>
            <p className="home-hero-intro">Seasonal plates, honest ingredients and the kind of hospitality that makes an ordinary day feel like something worth gathering for.</p>
            <div className="home-hero-actions">
              <Link href="/menu" className="btn btn-dark">Explore the menu <ArrowUpRight size={16} /></Link>
              <Link href="/reserve" className="btn btn-outline">Reserve a table</Link>
            </div>
            <div className="hero-signature"><span className="signature-line" /><span>Made with care in Karachi</span></div>
          </div>
          <div className="home-hero-photo">
            <Image src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1600&q=90" alt="Beautifully set restaurant table with warm natural light" fill priority sizes="(max-width: 760px) 100vw, 55vw" unoptimized />
            <div className="photo-caption"><span>01 / 03</span><span>Good food. Good company.</span></div>
            <div className="hero-stamp"><span>FRESH</span><strong>DAILY</strong><small>EST. 2024</small></div>
          </div>
        </div>
      </section>

      <section className="promise-strip">
        <div className="container-shell promise-grid">
          <div><Leaf size={20} /><span><strong>Season-led cooking</strong><small>Ingredients at their best</small></span></div>
          <div><HeartHandshake size={20} /><span><strong>Warm by nature</strong><small>Hospitality, always</small></span></div>
          <div><Clock3 size={20} /><span><strong>Made to be savoured</strong><small>Take your time with us</small></span></div>
        </div>
      </section>

      <section className="menu-preview-section section-space">
        <div className="container-shell">
          <div className="section-top-row">
            <div className="section-heading"><span className="eyebrow">A taste of what we do</span><h2>Simple things,<br /><em>beautifully done.</em></h2><p>Thoughtful combinations, familiar comforts and a few lovely surprises. Always made fresh, always worth sharing.</p></div>
            <Link href="/menu" className="text-link desktop-section-link">View the full menu <ArrowRight size={15} /></Link>
          </div>
          <FeaturedMenu />
          <div className="mobile-menu-cta"><Link href="/menu" className="btn btn-outline">View the full menu <ArrowRight size={15} /></Link></div>
        </div>
      </section>

      <section className="story-section" id="story">
        <div className="container-shell story-grid">
          <div className="story-image"><Image src="https://images.unsplash.com/photo-1559339352-11d035aa65de?w=1200&q=85" alt="Chef preparing a plate in the restaurant kitchen" fill sizes="(max-width: 760px) 100vw, 50vw" unoptimized /><span className="story-image-note">A little care goes a long way.</span></div>
          <div className="story-copy">
            <span className="eyebrow">Our way of doing things</span>
            <h2 className="serif">The best memories<br />begin with <em>one more seat.</em></h2>
            <p>We believe a restaurant should feel like a place you know, even on your first visit. A generous table, ingredients that speak for themselves and a team that remembers the little things.</p>
            <p>Our kitchen brings together local inspiration and a curious spirit — cooking food that feels considered, never complicated.</p>
            <Link href="/#visit" className="text-link">A little more about us <ArrowRight size={15} /></Link>
            <div className="story-quote"><Star size={15} fill="currentColor" /><span>Cook well. Welcome warmly. Leave room for dessert.</span></div>
          </div>
        </div>
      </section>

      <section className="visit-section section-space" id="visit">
        <div className="container-shell visit-grid">
          <div className="visit-copy">
            <span className="eyebrow">Your table is waiting</span>
            <h2 className="serif">Make a little<br /><em>time for good food.</em></h2>
            <p>Drop by for a long lunch, a quick catch-up or a dinner that runs a little later than planned. We will keep a seat ready.</p>
            <div className="visit-actions"><Link href="/reserve" className="btn btn-dark">Book your table <ArrowUpRight size={16} /></Link><Link href="/menu" className="text-link">Order online <ArrowRight size={15} /></Link></div>
            <div className="visit-details"><div><small>FIND US</small><strong>DHA Phase 6, Karachi</strong></div><div><small>OPEN DAILY</small><strong>12:00 pm – 11:00 pm</strong></div></div>
          </div>
          <div className="visit-photo"><Image src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1400&q=88" alt="Warm, welcoming restaurant dining room" fill sizes="(max-width: 760px) 100vw, 50vw" unoptimized /><div className="visit-photo-card"><span className="eyebrow">Come as you are</span><strong>Stay a little longer.</strong></div></div>
        </div>
      </section>

      <section className="closing-note">
        <div className="container-shell"><span className="eyebrow eyebrow-light">Good things are better shared</span><h2 className="serif">There&apos;s always room<br />for <em>one more.</em></h2><Link href="/reserve" className="btn btn-clay">Find your seat <ArrowUpRight size={16} /></Link></div>
      </section>
    </>
  );
}
