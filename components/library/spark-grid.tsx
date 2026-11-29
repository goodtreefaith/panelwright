"use client";

// Spark Grid — single file, no dependencies besides React 18+.
// Copy this file into your app as components/spark-grid.tsx and render <SparkGrid />.

type Accent = { h: number; s: number; v: number };

function kit(theme: "light" | "dark", a: Accent) {
  const A = (l: number, s = a.s * 100) => `hsl(${a.h} ${s}% ${l}%)`;
  const dark = theme === "dark";
  return {
    dark,
    bg: dark ? "#181818" : "#ffffff",
    raised: dark ? "#202020" : "#f6f6f5",
    sunken: dark ? "#141414" : "#fafafa",
    ink: dark ? "#f5f5f4" : "#101010",
    ink2: dark ? "#a3a3a1" : "#4a4a48",
    muted: dark ? "#6f6f6d" : "#8a8a86",
    line: dark ? "rgba(255,255,255,0.075)" : "rgba(0,0,0,0.085)",
    lineStrong: dark ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.16)",
    accent: A(dark ? 66 : 46),
    accentSoft: A(dark ? 22 : 92),
    accentGlow: `0 0 20px ${A(62)}55`,
    ok: dark ? "#3ddc97" : "#12855a",
    warn: dark ? "#f0b354" : "#a86a10",
    bad: dark ? "#f2705f" : "#bf4132",
  };
}

const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

const METRICS = [
  { name: "Revenue", value: "$6,627", delta: 62.3, up: true, good: true, series: [42, 44, 43, 48, 51, 49, 55, 58, 62, 60, 66, 70, 74, 78, 84, 92] },
  { name: "Active users", value: "1,941", delta: 10.1, up: true, good: true, series: [60, 64, 58, 70, 66, 62, 74, 68, 72, 80, 76, 84, 78, 88, 82, 90] },
  { name: "Conversion", value: "4.41%", delta: 49.0, up: true, good: true, series: [30, 32, 28, 34, 36, 40, 38, 44, 48, 46, 52, 58, 62, 60, 70, 78] },
  { name: "Churn", value: "1.30%", delta: 41.7, up: false, good: true, series: [80, 76, 78, 70, 66, 68, 60, 58, 52, 50, 48, 44, 40, 36, 34, 28] },
  { name: "P95 latency", value: "429 ms", delta: 90.8, up: true, good: false, series: [40, 42, 41, 44, 43, 46, 48, 45, 50, 49, 52, 54, 53, 56, 58, 60] },
  { name: "NPS", value: "43", delta: 16.4, up: true, good: true, series: [35, 40, 38, 44, 48, 42, 50, 46, 52, 55, 50, 58, 54, 60, 62, 66] },
];

function pathOf(series: number[]) {
  const min = Math.min(...series);
  const max = Math.max(...series);
  const span = max - min || 1;
  return series.map((v, i) => {
    const x = (i / (series.length - 1 || 1)) * 100;
    const y = 28 - ((v - min) / span) * 24;
    return `${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`;
  }).join(" ");
}

function endY(series: number[]) {
  const min = Math.min(...series);
  const max = Math.max(...series);
  const span = max - min || 1;
  return 28 - ((series[series.length - 1] - min) / span) * 24;
}

export default function SparkGrid({
  theme = "dark",
  accent = { h: 258, s: 0.51, v: 0.93 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 14,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <rect x="3" y="3" width="7" height="7" rx="1.4" />
          <rect x="14" y="3" width="7" height="7" rx="1.4" />
          <rect x="3" y="14" width="7" height="7" rx="1.4" />
          <rect x="14" y="14" width="7" height="7" rx="1.4" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Key metrics</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>LAST 30 DAYS</span>
      </div>

      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 12 }}>
        {METRICS.map((m, idx) => {
          const y = endY(m.series);
          const tone = m.good ? t.ok : t.warn;
          return (
            <div key={m.name} style={{ background: t.sunken, border: `1px solid ${t.line}`, borderRadius: 12, padding: "8px 8px 6px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 4, alignItems: "center" }}>
                <span style={{ fontSize: 9.5, color: t.muted }}>{m.name}</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 2, color: tone, fontFamily: MONO, fontSize: 8.5, fontVariantNumeric: "tabular-nums" }}>
                  <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden>
                    <path d={m.up ? "M4 7V1.5M1.6 3.6 4 1.4l2.4 2.2" : "M4 1v5.5M1.6 4.4 4 6.6l2.4-2.2"} fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {m.delta.toFixed(1)}%
                </span>
              </div>
              <div style={{ fontSize: 18, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", marginTop: 3 }}>{m.value}</div>
              <div style={{ position: "relative", height: 32, marginTop: 2 }}>
                <svg width="100%" height="32" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden>
                  <path d={pathOf(m.series)} fill="none" stroke={t.accent} strokeWidth="1.6" vectorEffect="non-scaling-stroke" opacity={idx === 0 ? 1 : 0.8} />
                </svg>
                <span
                  style={{
                    position: "absolute",
                    right: 0,
                    top: `${(y / 32) * 100}%`,
                    width: 6,
                    height: 6,
                    borderRadius: 99,
                    background: t.accent,
                    transform: "translate(40%, -50%)",
                    boxShadow: idx === 0 ? t.accentGlow : `0 0 6px ${t.accent}66`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
