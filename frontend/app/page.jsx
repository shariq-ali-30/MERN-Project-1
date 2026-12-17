import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Clock3, HeartHandshake, Leaf, MapPin, Star } from "lucide-react";
import FeaturedMenu from "@/components/featured-menu";

export default function HomePage() {
  return (
    <>
      <section className="df-home-hero">
        <div className="df-container df-home-hero-grid">
          <div className="df-home-copy">
            <span className="df-eyebrow">A neighbourhood kitchen in Karachi</span>
            <h1 className="df-serif">Come hungry.<br /><em>Leave a little happier.</em></h1>
            <p>Seasonal plates, familiar comforts and thoughtful little details. Pull up a chair, find your favourite dish and make yourself at home.</p>
            <div className="df-home-actions">
              <Link href="/menu" className="df-btn df-btn-primary">Explore the menu <ArrowUpRight size={16} /></Link>
              <Link href="/reserve" className="df-btn df-btn-light">Reserve a table <ArrowRight size={15} /></Link>
            </div>
            <div className="df-home-note">Made fresh every day · Served with care</div>
          </div>
          <div className="df-hero-visual">
            <div className="df-hero-photo">
              <Image src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1800&q=90" alt="An intimate restaurant table set for dinner" fill priority sizes="(max-width: 820px) 100vw, 55vw" unoptimized />
            </div>
            <div className="df-photo-stamp"><strong>Made</strong><small>WITH CARE</small></div>
            <div className="df-photo-index"><span>Good food. Good company.</span><small>SAFFRON & STONE · KARACHI</small></div>
          </div>
        </div>
      </section>

      <section className="df-trust-row" aria-label="What makes us special">
        <div className="df-trust-item"><span className="df-trust-icon"><Leaf size={18} /></span><span><strong>Fresh from the kitchen</strong><small>Prepared when you order</small></span></div>
        <div className="df-trust-item"><span className="df-trust-icon"><HeartHandshake size={18} /></span><span><strong>Hospitality, always</strong><small>Warm service, thoughtful details</small></span></div>
        <div className="df-trust-item"><span className="df-trust-icon"><Clock3 size={18} /></span><span><strong>Room for every moment</strong><small>Lunches, dinners and celebrations</small></span></div>
      </section>

      <section className="df-section">
        <div className="df-container">
          <div className="df-section-head">
            <div><span className="df-eyebrow">A few favourites</span><h2>Something good<br /><em>is cooking.</em></h2><p>Take a look at the dishes our kitchen is preparing. Your next favourite might be right here.</p></div>
            <Link href="/menu" className="df-text-link">See the full menu <ArrowRight size={15} /></Link>
          </div>
          <FeaturedMenu />
        </div>
      </section>

      <section className="df-story-section" id="story">
        <div className="df-container df-story-grid">
          <div className="df-story-photo">
            <Image src="https://images.unsplash.com/photo-1559339352-11d035aa65de?w=1400&q=85" alt="Chef carefully finishing a freshly prepared dish" fill sizes="(max-width: 820px) 100vw, 50vw" unoptimized />
          </div>
          <div className="df-story-copy">
            <span className="df-eyebrow">A little about us</span>
            <h2>Good meals are<br />better when <em>shared.</em></h2>
            <p>We believe the best restaurant experiences are built on simple things: honest ingredients, food made with care and a welcome that feels genuine.</p>
            <p>Whether you are dropping in for a quick lunch or gathering everyone around one table, we want every visit to feel easy, relaxed and worth remembering.</p>
            <Link href="/reserve" className="df-text-link">Come spend a little time with us <ArrowRight size={15} /></Link>
            <span className="df-story-quote">“Cook well. Welcome warmly. Always leave room for dessert.”</span>
          </div>
        </div>
      </section>

      <section className="df-visit-band" id="visit">
        <div className="df-container df-visit-grid">
          <div>
            <span className="df-eyebrow">Your table is waiting</span>
            <h2>Make time for<br /><em>something lovely.</em></h2>
            <p>Find us in DHA Phase 6, Karachi. We are open every day for good food, long conversations and one more bite.</p>
          </div>
          <div className="df-visit-actions">
            <Link href="/reserve" className="df-btn df-btn-clay">Book your table <ArrowUpRight size={16} /></Link>
            <Link href="/menu" className="df-btn df-btn-light">Order online <ArrowRight size={15} /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
