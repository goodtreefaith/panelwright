"use client";

// Slope Chart — single file, no dependencies besides React 18+.
// Copy this file into your app as components/slope-chart.tsx and render <SlopeChart />.

import { useState } from "react";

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

const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

type Row = { name: string; from: number; to: number };

// Share of voice (%) in 2025 vs 2026
const ROWS: Row[] = [
  { name: "Northwind", from: 31, to: 28 },
  { name: "Acme Cloud", from: 24, to: 29 },
  { name: "Globex", from: 19, to: 21 },
  { name: "Initech", from: 14, to: 9 },
  { name: "Umbrella", from: 8, to: 7 },
  { name: "Hooli", from: 4, to: 6 },
];

export default function SlopeChart({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number | null>(null);

  const w = 304;
  const h = 190;
  const xl = 92;
  const xr = w - 92;
  const top = 14;
  const bottom = h - 8;
  const lo = 0;
  const hi = 35;
  const y = (v: number) => bottom - ((v - lo) / (hi - lo || 1)) * (bottom - top);

  // Nudge labels apart so close values don't collide.
  const spread = (vals: number[]): number[] => {
    const order = vals.map((v, i) => ({ i, y: y(v) })).sort((a, b) => a.y - b.y);
    for (let k = 1; k < order.length; k++) if (order[k].y - order[k - 1].y < 13) order[k].y = order[k - 1].y + 13;
    const out: number[] = new Array(vals.length).fill(0);
    order.forEach((o) => (out[o.i] = o.y));
    return out;
  };
  const ly = spread(ROWS.map((r) => r.from));
  const ry = spread(ROWS.map((r) => r.to));

  return (
    <div
      style={{
        width: 340,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>Share of voice</div>
        <span style={{ marginLeft: "auto", fontSize: 9.5, color: t.muted, fontFamily: MONO }}>% of mentions</span>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", margin: "12px 0 0", padding: `0 ${xl - 16}px`, fontSize: 10, letterSpacing: "0.12em", fontFamily: MONO, color: t.muted }}>
        <span>2025</span>
        <span>2026</span>
      </div>

      <svg width={w} height={h} style={{ display: "block", marginTop: 4 }} onMouseLeave={() => setHover(null)}>
        <line x1={xl} x2={xl} y1={top - 6} y2={bottom + 4} stroke={t.line} />
        <line x1={xr} x2={xr} y1={top - 6} y2={bottom + 4} stroke={t.line} />
        {ROWS.map((r, i) => {
          const up = r.to > r.from;
          const color = up ? t.ok : r.to < r.from ? t.bad : t.muted;
          const on = hover === i;
          const dim = hover !== null && !on;
          return (
            <g key={r.name} onMouseEnter={() => setHover(i)} style={{ cursor: "default" }} opacity={dim ? 0.22 : 1}>
              <line x1={xl} y1={y(r.from)} x2={xr} y2={y(r.to)} stroke={color} strokeWidth={on ? 2.8 : 1.8} strokeLinecap="round" />
              <line x1={xl} y1={y(r.from)} x2={xr} y2={y(r.to)} stroke="transparent" strokeWidth="12" />
              <circle cx={xl} cy={y(r.from)} r={on ? 4.2 : 3.2} fill={t.bg} stroke={color} strokeWidth="2" />
              <circle cx={xr} cy={y(r.to)} r={on ? 4.2 : 3.2} fill={t.bg} stroke={color} strokeWidth="2" />
              <text x={xl - 9} y={ly[i] + 3} textAnchor="end" fontSize="10.5" fill={on ? t.ink : t.ink2} fontFamily={MONO} style={{ fontVariantNumeric: "tabular-nums" }}>
                {r.name} {r.from}
              </text>
              <text x={xr + 9} y={ry[i] + 3} textAnchor="start" fontSize="10.5" fill={on ? t.ink : t.ink2} fontFamily={MONO} style={{ fontVariantNumeric: "tabular-nums" }}>
                {r.to} {up ? "▲" : r.to < r.from ? "▼" : "–"}
              </text>
            </g>
          );
        })}
      </svg>

      <div style={{ marginTop: 10, paddingTop: 10, borderTop: `1px solid ${t.line}`, fontSize: 10.5, color: t.muted, minHeight: 16 }}>
        {hover === null ? (
          "Lines cross where rank changed. Hover to isolate one."
        ) : (
          <span>
            <span style={{ color: t.ink2 }}>{ROWS[hover].name}</span> moved{" "}
            <span style={{ fontFamily: MONO, color: ROWS[hover].to >= ROWS[hover].from ? t.ok : t.bad }}>
              {ROWS[hover].to - ROWS[hover].from >= 0 ? "+" : "−"}{Math.abs(ROWS[hover].to - ROWS[hover].from)} pts
            </span>
          </span>
        )}
      </div>
    </div>
  );
}
