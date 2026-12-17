import Image from "next/image";

export default function AuthLayout({ eyebrow, title, description, children }) {
  return (
    <section className="df-auth-wrap">
      <div className="df-auth-visual">
        <Image src="https://images.unsplash.com/photo-1547592180-85f173990554?w=1500&q=88" alt="Fresh food arranged for sharing around the table" fill sizes="(max-width: 820px) 100vw, 45vw" unoptimized />
        <div className="df-auth-visual-copy">
          <div className="df-auth-brand">SAFFRON <span>&</span> STONE</div>
          <span className="df-eyebrow" style={{ color: "#e1c98f" }}>A seat at our table</span>
          <h2>Good things<br />bring us together.</h2>
          <p>Thoughtful food, a warm welcome and a little more time for the people around you.</p>
        </div>
      </div>
      <div className="df-auth-panel">
        <div className="df-auth-content">
          <span className="df-eyebrow">{eyebrow}</span>
          <h1>{title}</h1>
          <p className="df-auth-intro">{description}</p>
          {children}
        </div>
      </div>
    </section>
  );
}
