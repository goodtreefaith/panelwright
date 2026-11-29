"use client";

// Petal Chart — single file, no dependencies besides React 18+.
// Copy this file into your app as components/petal-chart.tsx and render <PetalChart />.

import { useState } from "react";

type Accent = { h: number; s: number; v: number };

function kit(theme: "light" | "dark", a: Accent) {
  const A = (l: number, s = a.s * 100) => `hsl(${a.h} ${s}% ${l}%)`;
  const dark = theme === "dark";
  return {
    dark,
    A,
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

const PETALS = [
  { name: "Anticipation", n: 5 },
  { name: "Happiness", n: 12 },
  { name: "Awe", n: 10 },
  { name: "Admiration", n: 5 },
  { name: "Surprise", n: 12 },
  { name: "Sadness", n: 6 },
  { name: "Fear", n: 4 },
  { name: "Anger", n: 2 },
];

function polar(cx: number, cy: number, r: number, deg: number) {
  const a = (deg * Math.PI) / 180;
  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as const;
}

function wedge(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number) {
  const [x0, y0] = polar(cx, cy, r1, a0);
  const [x1, y1] = polar(cx, cy, r1, a1);
  const [x2, y2] = polar(cx, cy, r0, a1);
  const [x3, y3] = polar(cx, cy, r0, a0);
  return `M${x0} ${y0} A${r1} ${r1} 0 0 1 ${x1} ${y1} L${x2} ${y2} A${r0} ${r0} 0 0 0 ${x3} ${y3}Z`;
}

export default function PetalChart({
  theme = "dark",
  accent = { h: 343, s: 0.72, v: 0.99 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [hover, setHover] = useState<number | null>(null);

  const total = PETALS.reduce((a, p) => a + p.n, 0);
  const max = Math.max(...PETALS.map((p) => p.n)) || 1;
  const topIdx = PETALS.findIndex((p) => p.n === max);

  const size = 236;
  const cx = size / 2;
  const cy = size / 2;
  const R = 112;
  const r0 = 24;
  const step = 360 / PETALS.length;
  const gap = 2.4;

  return (
    <div
      style={{
        width: 352,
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
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(120% 80% at 50% 130%, ${t.accent}22, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M12 21c-3-2-5-5-5-9 0-3 2-5 5-8 3 3 5 5 5 8 0 4-2 7-5 9z" />
          <path d="M12 21c-5 0-9-3-9-8 3 0 6 1 8 3M12 21c5 0 9-3 9-8-3 0-6 1-8 3" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Emotions</span>
        <span
          style={{
            marginLeft: "auto",
            fontFamily: MONO,
            fontSize: 9,
            letterSpacing: "0.1em",
            color: t.muted,
          }}
        >
          THIS MONTH
        </span>
      </div>

      <div style={{ position: "relative", display: "grid", placeItems: "center", marginTop: 8 }}>
        <svg width={size} height={size} style={{ display: "block", overflow: "visible" }} role="img" aria-label={`${total} moments across ${PETALS.length} emotions`}>
          <defs>
            <linearGradient id="petal-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={t.A(t.dark ? 58 : 40)} />
              <stop offset="1" stopColor={t.A(t.dark ? 70 : 52)} />
            </linearGradient>
          </defs>
          <circle cx={cx} cy={cy} r={R + 5} fill="none" stroke={t.lineStrong} strokeWidth="1" strokeDasharray="1 3" />
          {PETALS.map((p, i) => {
            const mid = -90 + i * step;
            const a0 = mid - step / 2 + gap / 2;
            const a1 = mid + step / 2 - gap / 2;
            const fillR = r0 + (p.n / max) * (R - r0);
            const peak = i === topIdx;
            const active = hover === i;
            const [lx, ly] = polar(cx, cy, r0 + (R - r0) * 0.7, mid);
            const onFill = fillR > r0 + (R - r0) * 0.7 + 12;
            return (
              <g
                key={p.name}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                style={{ cursor: "default" }}
              >
                <path d={wedge(cx, cy, r0, R, a0, a1)} fill={t.dark ? "#202020" : "#f1f1f0"} stroke={t.line} />
                <path
                  d={wedge(cx, cy, r0, fillR, a0, a1)}
                  fill="url(#petal-fill)"
                  opacity={peak || active ? 1 : 0.5}
                  style={{
                    filter: peak ? `drop-shadow(0 0 8px ${t.accent}77)` : "none",
                    transition: "opacity .15s ease",
                  }}
                />
                <text
                  x={lx}
                  y={ly + 1}
                  textAnchor="middle"
                  fontSize="14"
                  fontWeight="600"
                  fill={onFill ? (t.dark ? "#14090c" : "#ffffff") : t.ink}
                >
                  {p.n}
                </text>
                <text
                  x={lx}
                  y={ly + 12}
                  textAnchor="middle"
                  fontSize="7.5"
                  fill={onFill ? (t.dark ? "#14090cb0" : "#ffffffcc") : t.muted}
                >
                  {p.name}
                </text>
              </g>
            );
          })}
          <circle cx={cx} cy={cy} r={r0 - 3} fill={t.dark ? "#141414" : "#fafafa"} stroke={t.line} />
        </svg>
      </div>

      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "baseline",
          justifyContent: "center",
          gap: 6,
          marginTop: 4,
        }}
      >
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          {hover === null ? total : PETALS[hover].n}
        </span>
        <span style={{ fontSize: 11, color: t.ink2 }}>
          {hover === null ? "moments" : PETALS[hover].name.toLowerCase()}
        </span>
      </div>
    </div>
  );
}
