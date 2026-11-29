import { notFound } from "next/navigation";
import Link from "next/link";
import { REGISTRY, bySlug } from "@/lib/registry";
import { CATEGORY_TONE, categoryLabel } from "@/lib/types";
import { DetailView } from "@/components/site/DetailView";

export const dynamicParams = false;

export function generateStaticParams() {
  return REGISTRY.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const meta = bySlug(slug);
  if (!meta) return { title: "Not found — Supply Open" };
  return {
    title: `${meta.title} — React ${categoryLabel(meta.category)} component | Supply Open`,
    description: meta.description,
  };
}

export default async function ComponentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const meta = bySlug(slug);
  if (!meta) notFound();

  const sameCat = REGISTRY.filter((c) => c.category === meta.category);
  const idx = sameCat.findIndex((c) => c.slug === slug);
  const prev = idx > 0 ? sameCat[idx - 1] : null;
  const next = idx < sameCat.length - 1 ? sameCat[idx + 1] : null;

  const tone = CATEGORY_TONE[meta.category];
  // A few related items from the same category for discovery.
  const related = sameCat
    .filter((c) => c.slug !== slug)
    .slice(Math.max(0, idx - 2), Math.max(0, idx - 2) + 3);

  return (
    <div className="wrap detail">
      <div className="crumbs">
        <Link href="/">Components</Link>
        <span>/</span>
        <Link href={`/?category=${meta.category}`}>{categoryLabel(meta.category)}</Link>
        <span>/</span>
        <span style={{ color: "var(--ink)" }}>{meta.title}</span>
      </div>

      <div className="detail-head">
        <div style={{ maxWidth: "62ch" }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <span className="badge" data-tier={meta.tier}>
              {meta.tier}
            </span>
            <span className="badge" style={{ color: tone, borderColor: `${tone}55`, background: `${tone}10` }}>
              {categoryLabel(meta.category)}
            </span>
          </div>
          <h1 className="detail-title" style={{ marginTop: 10 }}>
            {meta.title}
          </h1>
          <p className="detail-desc">{meta.description}</p>
          <div className="tags">
            {meta.tags.map((t) => (
              <span className="tag" key={t}>
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>

      <DetailView slug={meta.slug} title={meta.title} meta={meta} />

      <div className="install">
        <b style={{ color: "var(--ink)" }}>Install:</b> save the file as{" "}
        <code>components/{meta.slug}.tsx</code>, then import it. It needs React 18+
        only. Pass <code>theme=&quot;dark&quot;</code> to use the dark palette.
      </div>

      {related.length > 0 && (
        <div style={{ marginTop: 34 }}>
          <div className="panel-label" style={{ marginBottom: 10 }}>
            More in {categoryLabel(meta.category)}
          </div>
          <div className="next-prev" style={{ marginTop: 0, paddingTop: 0, borderTop: 0 }}>
            {related.map((r) => (
              <Link key={r.slug} href={`/components/${r.slug}`} className="nav-card">
                <small>{r.tier}</small>
                <b>{r.title}</b>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="next-prev">
        {prev ? (
          <Link href={`/components/${prev.slug}`} className="nav-card">
            <small>← Previous</small>
            <b>{prev.title}</b>
          </Link>
        ) : (
          <span style={{ flex: 1 }} />
        )}
        {next ? (
          <Link href={`/components/${next.slug}`} className="nav-card" style={{ textAlign: "right" }}>
            <small>Next →</small>
            <b>{next.title}</b>
          </Link>
        ) : (
          <span style={{ flex: 1 }} />
        )}
      </div>
    </div>
  );
}
