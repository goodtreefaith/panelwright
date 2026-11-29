"use client";

// Box Plot — single file, no dependencies besides React 18+.
// Copy this file into your app as components/box-plot.tsx and render <BoxPlot />.

import { useMemo, useState } from "react";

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

const GROUPS: { name: string; values: number[] }[] = [
  { name: "EU", values: [74, 102, 124, 142, 158, 172, 184, 196, 197, 210, 236, 268, 318, 430] },
  { name: "US", values: [90, 108, 122, 132, 140, 148, 154, 162, 170, 178, 190, 208] },
  { name: "APAC", values: [160, 210, 236, 258, 274, 290, 306, 322, 340, 362, 400, 530, 548] },
  { name: "LATAM", values: [64, 110, 146, 178, 197, 228, 250, 274, 302, 336, 392, 520] },
];

const Y_MAX = 600;
const TICKS = [0, 150, 300, 450, 600];

function quantile(sorted: number[], p: number) {
  const i = (sorted.length - 1) * p;
  const lo = Math.floor(i);
  const hi = Math.ceil(i);
  const a = sorted[lo] ?? 0;
  const b = sorted[hi] ?? a;
  return a + (b - a) * (i - lo);
}

export default function BoxPlot({
  theme = "dark",
  accent = { h: 224, s: 0.63, v: 0.88 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [points, setPoints] = useState(false);
  const [hover, setHover] = useState<number | null>(null);

  const stats = useMemo(
    () =>
      GROUPS.map((g) => {
        const s = [...g.values].sort((a, b) => a - b);
        const q1 = quantile(s, 0.25);
        const q3 = quantile(s, 0.75);
        const iqr = q3 - q1 || 1;
        const fenceLo = q1 - 1.5 * iqr;
        const fenceHi = q3 + 1.5 * iqr;
        const inside = s.filter((v) => v >= fenceLo && v <= fenceHi);
        const outliers = s.filter((v) => v < fenceLo || v > fenceHi);
        return {
          name: g.name,
          values: g.values,
          min: s[0] ?? 0,
          max: s[s.length - 1] ?? 0,
          q1,
          q3,
          med: quantile(s, 0.5),
          whiskLo: inside[0] ?? s[0] ?? 0,
          whiskHi: inside[inside.length - 1] ?? s[s.length - 1] ?? 0,
          outliers,
        };
      }),
    [],
  );

  const pooled = useMemo(() => {
    const all = GROUPS.flatMap((g) => g.values).sort((a, b) => a - b);
    return Math.round(quantile(all, 0.5));
  }, []);

  const plotH = 168;
  const plotW = 250;
  const y = (v: number) => plotH - (v / Y_MAX) * plotH;
  const focus = hover ?? 2;

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 16,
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
          <rect x="4" y="3" width="6" height="8" rx="1" />
          <path d="M7 11v3M14 7v10M11 10h6v6h-6z" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Response time by region</span>
        <button
          onClick={() => setPoints((p) => !p)}
          aria-pressed={points}
          style={{
            marginLeft: "auto",
            border: `1px solid ${t.line}`,
            background: points ? t.raised : t.dark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)",
            color: points ? t.ink : t.muted,
            borderRadius: 20,
            padding: "3px 9px",
            font: "inherit",
            fontSize: 10.5,
            cursor: "pointer",
            boxShadow: points ? `0 1px 0 ${t.lineStrong}` : "none",
          }}
        >
          Points
        </button>
      </div>

      <div style={{ position: "relative", marginTop: 10, display: "flex", alignItems: "baseline", gap: 6 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{pooled}</span>
        <span style={{ fontSize: 12, color: t.ink2 }}>ms median · all groups</span>
      </div>

      <div style={{ position: "relative", display: "flex", marginTop: 6 }} onMouseLeave={() => setHover(null)}>
        <svg width="36" height={plotH} aria-hidden>
          {TICKS.map((tick) => (
            <text key={tick} x={32} y={y(tick) + 3} textAnchor="end" fontSize="8" fontFamily={MONO} fill={t.muted}>
              {tick}
            </text>
          ))}
        </svg>
        <svg width={plotW} height={plotH} role="img" aria-label="Box plot of response time by region">
          {TICKS.map((tick) => (
            <line key={tick} x1={0} x2={plotW} y1={y(tick)} y2={y(tick)} stroke={t.line} />
          ))}
          {stats.map((g, i) => {
            const cx = ((i + 0.5) / stats.length) * plotW;
            const hot = i === focus;
            const boxW = 22;
            return (
              <g key={g.name} onMouseEnter={() => setHover(i)} style={{ cursor: "default" }}>
                <line x1={cx} x2={cx} y1={y(g.whiskLo)} y2={y(g.whiskHi)} stroke={t.accent} strokeWidth="1.2" opacity={hot ? 1 : 0.55} />
                <line x1={cx - 7} x2={cx + 7} y1={y(g.whiskHi)} y2={y(g.whiskHi)} stroke={t.accent} strokeWidth="1.2" opacity={hot ? 1 : 0.55} />
                <line x1={cx - 7} x2={cx + 7} y1={y(g.whiskLo)} y2={y(g.whiskLo)} stroke={t.accent} strokeWidth="1.2" opacity={hot ? 1 : 0.55} />
                <rect
                  x={cx - boxW / 2}
                  y={y(g.q3)}
                  width={boxW}
                  height={Math.max(2, y(g.q1) - y(g.q3))}
                  rx={2}
                  fill={t.accent}
                  fillOpacity={hot ? 0.16 : 0.06}
                  stroke={t.accent}
                  strokeWidth={hot ? 1.6 : 1.2}
                  opacity={hot ? 1 : 0.6}
                  style={{ filter: hot ? `drop-shadow(0 0 5px ${t.accent}88)` : "none" }}
                />
                <line x1={cx - boxW / 2} x2={cx + boxW / 2} y1={y(g.med)} y2={y(g.med)} stroke={t.ink} strokeWidth="1.6" />
                {g.outliers.map((o) => (
                  <circle key={o} cx={cx} cy={y(o)} r={3.2} fill={t.bg} stroke={t.accent} strokeWidth="1.3" opacity={hot ? 1 : 0.7} />
                ))}
                {points &&
                  g.values.map((v, k) => (
                    <circle key={k} cx={cx + ((k % 5) - 2) * 2.1} cy={y(v)} r={1.7} fill={t.accent} opacity={0.55} />
                  ))}
                <text x={cx} y={plotH - 2} textAnchor="middle" fontSize="9" fontFamily={MONO} fill={hot ? t.ink : t.muted}>
                  {g.name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div
        style={{
          position: "relative",
          marginTop: 8,
          display: "flex",
          justifyContent: "space-between",
          padding: "7px 10px",
          borderRadius: 10,
          background: t.sunken,
          border: `1px solid ${t.line}`,
          fontFamily: MONO,
          fontSize: 8,
          letterSpacing: "0.08em",
          color: t.muted,
        }}
      >
        <span>MIN —</span>
        <span>Q1 —</span>
        <span>MEDIAN —</span>
        <span>Q3 —</span>
        <span>MAX —</span>
      </div>
      <div style={{ position: "relative", marginTop: 8, textAlign: "center", fontSize: 10.5, color: t.muted, minHeight: 16 }}>
        {hover === null
          ? "Hover a group for its summary"
          : `${stats[hover]?.name} · min ${Math.round(stats[hover]?.min ?? 0)} · q1 ${Math.round(stats[hover]?.q1 ?? 0)} · median ${Math.round(stats[hover]?.med ?? 0)} · q3 ${Math.round(stats[hover]?.q3 ?? 0)} · max ${Math.round(stats[hover]?.max ?? 0)}`}
      </div>
    </div>
  );
}
