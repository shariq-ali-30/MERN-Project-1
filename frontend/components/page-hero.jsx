export default function PageHero({ eyebrow = "Saffron & Stone", title, description, aside }) {
  return (
    <section className="page-hero">
      <div className="container-shell page-hero-inner">
        <div>
          <span className="eyebrow">{eyebrow}</span>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>
        {aside && <div className="page-hero-aside">{aside}</div>}
      </div>
    </section>
  );
}
