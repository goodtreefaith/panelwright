"use client";

// Radial Bar Chart — single file, no dependencies besides React 18+.
// Copy this file into your app as components/radial-bar-chart.tsx and render <RadialBarChart />.

import { useState } from "react";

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

const LETTERS = ["D", "J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N"];
const NAMES = ["Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];
const SERIES: Record<2025 | 2026, number[]> = {
  2026: [128, 78, 72, 84, 90, 96, 88, 82, 94, 102, 98, 79],
  2025: [86, 62, 58, 64, 70, 74, 66, 60, 68, 72, 70, 58],
};

function slice(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number) {
  const large = a1 - a0 > Math.PI ? 1 : 0;
  const p = (r: number, a: number) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  const [x0, y0] = p(r1, a0);
  const [x1, y1] = p(r1, a1);
  const [x2, y2] = p(r0, a1);
  const [x3, y3] = p(r0, a0);
  return `M ${x0} ${y0} A ${r1} ${r1} 0 ${large} 1 ${x1} ${y1} L ${x2} ${y2} A ${r0} ${r0} 0 ${large} 0 ${x3} ${y3} Z`;
}

export default function RadialBarChart({
  theme = "dark",
  accent = { h: 191, s: 0.79, v: 0.92 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100) => `hsl(${accent.h} ${s}% ${l}%)`;
  const [year, setYear] = useState<2025 | 2026>(2026);
  const [hover, setHover] = useState<number | null>(null);
  const data = SERIES[year];
  const other = SERIES[year === 2026 ? 2025 : 2026];
  const total = data.reduce((s, n) => s + n, 0);
  const otherTotal = other.reduce((s, n) => s + n, 0);
  const max = Math.max(...data) || 1;
  const best = data.indexOf(max);
  const avg = Math.round(total / (data.length || 1));
  const delta = Math.round(((total - otherTotal) / (otherTotal || 1)) * 100);

  const size = 214;
  const cx = size / 2;
  const cy = size / 2;
  const inner = 52;
  const gap = 0.045;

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
          <circle cx="12" cy="12" r="8" />
          <path d="M12 4a8 8 0 0 1 8 8" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Monthly orders</span>
        <div
          style={{
            marginLeft: "auto",
            display: "flex",
            gap: 1,
            padding: 2,
            borderRadius: 7,
            background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)",
            border: `1px solid ${t.line}`,
          }}
        >
          {([2025, 2026] as const).map((y) => (
            <button
              key={y}
              type="button"
              onClick={() => setYear(y)}
              aria-pressed={year === y}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 8px",
                font: "inherit",
                fontSize: 9.5,
                cursor: "pointer",
                background: year === y ? t.raised : "transparent",
                color: year === y ? t.ink : t.muted,
                boxShadow: year === y ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {y}
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", display: "grid", placeItems: "center", marginTop: 4 }}>
        <svg width={size} height={size} role="img" aria-label={`Monthly orders ${year}, total ${total.toLocaleString()}`} onMouseLeave={() => setHover(null)}>
          {data.map((v, i) => {
            const a0 = -Math.PI / 2 + (i / 12) * Math.PI * 2 + gap;
            const a1 = -Math.PI / 2 + ((i + 1) / 12) * Math.PI * 2 - gap;
            const outer = inner + 8 + (v / max) * 34;
            const isBest = i === best;
            const hot = hover === i;
            return (
              <path
                key={NAMES[i]}
                d={slice(cx, cy, inner, outer, a0, a1)}
                fill={isBest ? t.accent : A(t.dark ? 42 + (v / max) * 18 : 40)}
                opacity={isBest ? 1 : hot ? 0.85 : 0.55 + (v / max) * 0.3}
                style={{ filter: isBest ? `drop-shadow(0 0 8px ${t.accent}aa)` : undefined, cursor: "pointer" }}
                onMouseEnter={() => setHover(i)}
              />
            );
          })}
          {LETTERS.map((letter, i) => {
            const a = -Math.PI / 2 + ((i + 0.5) / 12) * Math.PI * 2;
            const r = 102;
            return (
              <text key={`${letter}-${i}`} x={cx + Math.cos(a) * r} y={cy + Math.sin(a) * r + 3} textAnchor="middle" fontSize="9" fontFamily={MONO} fill={i === best ? t.ink : t.muted}>
                {letter}
              </text>
            );
          })}
          <circle cx={cx} cy={cy} r={inner - 6} fill={t.dark ? "#141414" : "#fbfbfa"} stroke={t.line} />
          <text x={cx} y={cy - 10} textAnchor="middle" fontSize="8" fontFamily={MONO} fill={t.muted} letterSpacing="0.12em">
            {hover === null ? `TOTAL ${year}` : NAMES[hover].toUpperCase()}
          </text>
          <text x={cx} y={cy + 14} textAnchor="middle" fontSize="26" fontWeight="600" fill={t.ink} fontFamily={SANS} letterSpacing="-0.03em">
            {(hover === null ? total : data[hover]).toLocaleString()}
          </text>
        </svg>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8, marginTop: 2, paddingTop: 10, borderTop: `1px solid ${t.line}`, fontSize: 11.5 }}>
        <span style={{ color: t.muted }}>Best</span>
        <span style={{ color: t.accent, fontWeight: 650 }}>{NAMES[best]}</span>
        <span style={{ color: t.ink2 }}>Avg {avg} orders</span>
        <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 3, color: delta >= 0 ? t.ok : t.bad, fontFamily: MONO, fontSize: 11, fontVariantNumeric: "tabular-nums" }}>
          <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden>
            <path d={delta >= 0 ? "M5 8V2M2 4.5 5 2l3 2.5" : "M5 2v6M2 5.5 5 8l3-2.5"} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {delta >= 0 ? "+" : ""}
          {delta}% vs {year === 2026 ? 2025 : 2026}
        </span>
      </div>
    </div>
  );
}
