import Image from "next/image";

export default function AuthLayout({ eyebrow, title, description, children }) {
  return (
    <section className="auth-page">
      <div className="auth-visual">
        <Image src="https://images.unsplash.com/photo-1547592180-85f173990554?w=1400&q=85" alt="Fresh food prepared for sharing" fill sizes="(max-width: 760px) 100vw, 50vw" unoptimized />
        <div className="auth-visual-caption"><span className="eyebrow eyebrow-light">A seat at our table</span><h2>Good things<br />bring us together.</h2><p>Thoughtful food and a warm welcome, every time.</p></div>
      </div>
      <div className="auth-panel">
        <div className="auth-form-wrap">
          <span className="eyebrow">{eyebrow}</span>
          <h1>{title}</h1>
          <p>{description}</p>
          {children}
        </div>
      </div>
    </section>
  );
}
