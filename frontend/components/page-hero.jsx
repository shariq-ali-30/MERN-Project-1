export default function PageHero({ eyebrow = "Saffron & Stone", title, description, aside }) {
  return (
    <section className="df-page-hero">
      <div className="df-page-hero-inner">
        <div>
          <span className="df-eyebrow">{eyebrow}</span>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>
        {aside && <div className="df-page-hero-aside">{aside}</div>}
      </div>
    </section>
  );
}
