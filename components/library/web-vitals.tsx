"use client";

// Web Vitals — single file, no dependencies besides React 18+.
// Copy this file into your app as components/web-vitals.tsx and render <WebVitals />.

const THEME = {
  light: {
    bg: "#ffffff", panel: "#f2f5f6", ink: "#0d1417", ink2: "#39474d",
    muted: "#5f6d73", line: "#dbe2e5", accent: "#0a6c86", ok: "#1b7f4c",
    warn: "#9a6200", bad: "#b8322a",
  },
  dark: {
    bg: "#111517", panel: "#182023", ink: "#ecf1f3", ink2: "#b6c3c8",
    muted: "#869399", line: "#263136", accent: "#56c3dc", ok: "#4fcf95",
    warn: "#e3ae4c", bad: "#f07a6c",
  },
};

type Grade = "good" | "needs" | "poor";

const METRICS: {
  key: string;
  label: string;
  value: string;
  unit: string;
  grade: Grade;
  hint: string;
  pct: number;
}[] = [
  { key: "lcp", label: "LCP", value: "1.9", unit: "s", grade: "good", hint: "Largest Contentful Paint", pct: 38 },
  { key: "inp", label: "INP", value: "142", unit: "ms", grade: "good", hint: "Interaction to Next Paint", pct: 47 },
  { key: "cls", label: "CLS", value: "0.19", unit: "", grade: "needs", hint: "Cumulative Layout Shift", pct: 63 },
  { key: "ttfb", label: "TTFB", value: "410", unit: "ms", grade: "needs", hint: "Time to First Byte", pct: 68 },
  { key: "fcp", label: "FCP", value: "1.2", unit: "s", grade: "good", hint: "First Contentful Paint", pct: 30 },
  { key: "tbt", label: "TBT", value: "820", unit: "ms", grade: "poor", hint: "Total Blocking Time", pct: 88 },
];

export default function WebVitals({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const gradeColor = (g: Grade) => (g === "good" ? t.ok : g === "needs" ? t.warn : t.bad);

  const score = 78;

  return (
    <div
      style={{
        width: 356,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 600, color: t.ink }}>
            Core Web Vitals
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 5, marginTop: 2 }}>
            <span style={{ fontSize: 26, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
              {score}
            </span>
            <span style={{ fontSize: 10.5, color: t.muted }}>/100 field score</span>
          </div>
        </div>
        <div style={{ marginLeft: "auto", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 9.5, color: t.muted, textAlign: "right" }}>
          75th percentile
          <br />
          last 28 days
        </div>
      </div>

      <div style={{ marginTop: 14, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        {METRICS.map((m) => {
          const c = gradeColor(m.grade);
          return (
            <div
              key={m.key}
              title={m.hint}
              style={{
                borderRadius: 8,
                padding: "8px 9px",
                background: t.panel,
              }}
            >
              <div style={{ display: "flex", alignItems: "baseline", gap: 5 }}>
                <span style={{ fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 9.5, color: t.ink2, letterSpacing: "0.04em" }}>
                  {m.label}
                </span>
                <span
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: 999,
                    background: c,
                    marginLeft: "auto",
                  }}
                />
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 2, marginTop: 2 }}>
                <span style={{ fontSize: 17, fontWeight: 600, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.02em" }}>
                  {m.value}
                </span>
                <span style={{ fontSize: 9.5, color: t.muted }}>{m.unit}</span>
              </div>
              <div style={{ height: 3, borderRadius: 999, background: t.line, marginTop: 6, position: "relative", overflow: "hidden" }}>
                <div style={{ width: `${m.pct}%`, height: "100%", background: c, borderRadius: 999 }} />
                <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 1, background: t.bg }} />
                <div style={{ position: "absolute", left: "75%", top: 0, bottom: 0, width: 1, background: t.bg }} />
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 12, display: "flex", gap: 10, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 9, color: t.muted }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><span style={{ width: 6, height: 6, borderRadius: 999, background: t.ok }} />good</span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><span style={{ width: 6, height: 6, borderRadius: 999, background: t.warn }} />needs improvement</span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><span style={{ width: 6, height: 6, borderRadius: 999, background: t.bad }} />poor</span>
      </div>
    </div>
  );
}
