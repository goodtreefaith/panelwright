import { REGISTRY, countByCategory, countFree } from "@/lib/registry";
import { CATEGORIES, CATEGORY_TONE } from "@/lib/types";
import { Gallery } from "@/components/site/Gallery";

export default function HomePage() {
  const counts = countByCategory();
  const free = countFree();

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="eyebrow">
            <span className="dot-live" aria-hidden />
            Open source · MIT
          </div>
          <h1>
            {REGISTRY.length} React components for{" "}
            <em>dashboards and AI apps.</em>
          </h1>
          <p>
            Analytics, charts, notifications, controls, social and AI widgets in one
            visual language. Each one is a single <code>.tsx</code> file — dark and
            light, no dependencies besides React. Preview it live, copy the file,
            paste it into your app.
          </p>

          <div className="hero-stats">
            <span className="stat-chip">
              <b>{REGISTRY.length}</b> components
            </span>
            <span className="stat-chip">
              <b>{free}</b> free
            </span>
            <span className="stat-chip">
              <b>{CATEGORIES.length}</b> categories
            </span>
            <span className="stat-chip">
              <b>0</b> dependencies
            </span>
            <span className="stat-chip">
              <b>$0</b> forever
            </span>
          </div>
        </div>
      </section>

      <Gallery registry={REGISTRY} />

      <section className="wrap" style={{ paddingBottom: 70 }}>
        <div className="cat-grid">
          {CATEGORIES.map((c) => (
            <div key={c.id} className="cat-tile">
              <div className="cat-tile-head">
                <span className="pill-dot" style={{ background: CATEGORY_TONE[c.id] }} />
                <span className="panel-label">{c.label}</span>
              </div>
              <div className="cat-tile-blurb">{c.blurb}</div>
              <div className="cat-tile-count">{counts[c.id] ?? 0} components</div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
