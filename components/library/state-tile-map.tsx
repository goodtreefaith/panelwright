"use client";

// State Tile Map — single file, no dependencies besides React 18+.
// Copy this file into your app as components/state-tile-map.tsx and render <StateTileMap />.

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

// [code, column, row] on an 11 × 8 tile grid
const TILES: [string, number, number][] = [
  ["AK", 0, 0], ["ME", 10, 0],
  ["WI", 5, 1], ["VT", 9, 1], ["NH", 10, 1],
  ["WA", 0, 2], ["ID", 1, 2], ["MT", 2, 2], ["ND", 3, 2], ["MN", 4, 2], ["IL", 5, 2], ["MI", 6, 2], ["NY", 8, 2], ["MA", 9, 2],
  ["OR", 0, 3], ["NV", 1, 3], ["WY", 2, 3], ["SD", 3, 3], ["IA", 4, 3], ["IN", 5, 3], ["OH", 6, 3], ["PA", 7, 3], ["NJ", 8, 3], ["CT", 9, 3], ["RI", 10, 3],
  ["CA", 0, 4], ["UT", 1, 4], ["CO", 2, 4], ["NE", 3, 4], ["MO", 4, 4], ["KY", 5, 4], ["WV", 6, 4], ["VA", 7, 4], ["MD", 8, 4], ["DE", 9, 4],
  ["AZ", 1, 5], ["NM", 2, 5], ["KS", 3, 5], ["AR", 4, 5], ["TN", 5, 5], ["NC", 6, 5], ["SC", 7, 5], ["DC", 8, 5],
  ["OK", 3, 6], ["LA", 4, 6], ["MS", 5, 6], ["AL", 6, 6], ["GA", 7, 6],
  ["HI", 0, 7], ["TX", 3, 7], ["FL", 8, 7],
];

const BIG: Record<string, number> = { CA: 5.2, TX: 4.6, NY: 4.4, FL: 3.6, WA: 3.2, IL: 3.0, MA: 2.8, CO: 2.4, GA: 2.2, PA: 2.2, VA: 2.0, NC: 2.0, OH: 1.8, AZ: 1.6 };

function seed(code: string): number {
  let h = 7;
  for (let i = 0; i < code.length; i++) h = (h * 31 + code.charCodeAt(i)) % 97;
  return h / 97;
}

type Metric = "accounts" | "mrr";

export default function StateTileMap({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [metric, setMetric] = useState<Metric>("accounts");
  const [hover, setHover] = useState<string | null>(null);

  // accounts per state; MRR is accounts × a seeded ARPA
  const accounts: Record<string, number> = {};
  const mrr: Record<string, number> = {};
  TILES.forEach(([code]) => {
    const a = Math.round((BIG[code] ?? 0.5 + seed(code) * 1.2) * 38 + seed(code + "x") * 14);
    accounts[code] = a;
    mrr[code] = Math.round(a * (210 + seed(code + "m") * 160));
  });
  const values = metric === "accounts" ? accounts : mrr;
  const list = Object.values(values);
  const max = Math.max(...list, 1);
  const total = list.reduce((a, b) => a + b, 0);
  const fmt = (v: number) => (metric === "accounts" ? v.toLocaleString() : `$${(v / 1000).toFixed(1)}k`);

  const ranked = Object.entries(values).sort((a, b) => b[1] - a[1]);
  const topThree = ranked.slice(0, 3).reduce((a, [, v]) => a + v, 0);
  const focus = hover ?? ranked[0][0];

  const COLS = 11;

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
      <div style={{ display: "flex", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>
            {metric === "accounts" ? "Customers by state" : "MRR by state"}
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 7, marginTop: 4 }}>
            <span style={{ fontSize: 27, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{fmt(total)}</span>
            <span style={{ fontSize: 11.5, color: t.muted }}>{((topThree / (total || 1)) * 100).toFixed(0)}% in top 3</span>
          </div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 2, background: t.panel, padding: 2, borderRadius: 7 }}>
          {(["accounts", "mrr"] as const).map((m) => (
            <button
              key={m}
              aria-label={`Color by ${m}`}
              aria-pressed={metric === m}
              onClick={() => setMetric(m)}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 8px",
                fontSize: 10,
                fontFamily: MONO,
                cursor: "pointer",
                background: metric === m ? t.bg : "transparent",
                color: metric === m ? t.ink : t.muted,
                boxShadow: metric === m ? "0 1px 2px rgba(0,0,0,.08)" : "none",
              }}
            >
              {m === "accounts" ? "#" : "$"}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: `repeat(${COLS}, 1fr)`, gridTemplateRows: "repeat(8, auto)", gap: 3, marginTop: 14 }}>
        {TILES.map(([code, col, row]) => {
          const k = values[code] / max;
          const active = focus === code;
          return (
            <div
              key={code}
              aria-label={`${code}: ${fmt(values[code])}`}
              onMouseEnter={() => setHover(code)}
              onMouseLeave={() => setHover(null)}
              style={{
                gridColumn: col + 1,
                gridRow: row + 1,
                aspectRatio: "1 / 1",
                borderRadius: 4,
                display: "grid",
                placeItems: "center",
                fontFamily: MONO,
                fontSize: 8.5,
                fontWeight: 600,
                background: `color-mix(in srgb, ${t.accent} ${Math.round(10 + k * 82)}%, ${t.panel})`,
                color: k > 0.45 ? "#fff" : t.ink2,
                outline: active ? `1.5px solid ${t.ink}` : "none",
                outlineOffset: 1,
                cursor: "default",
                transition: "transform .1s ease",
                transform: hover === code ? "scale(1.12)" : "none",
                zIndex: hover === code ? 1 : 0,
              }}
            >
              {code}
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 13, paddingTop: 11, borderTop: `1px solid ${t.line}` }}>
        <span style={{ fontSize: 9.5, color: t.muted, fontFamily: MONO }}>low</span>
        <div style={{ width: 70, height: 4, borderRadius: 999, background: `linear-gradient(90deg, ${t.panel}, ${t.accent})` }} />
        <span style={{ fontSize: 9.5, color: t.muted, fontFamily: MONO }}>{fmt(max)}</span>
        <span style={{ marginLeft: "auto", fontSize: 10.5, color: t.ink2 }}>
          <b style={{ color: t.ink }}>{focus}</b>{" "}
          <span style={{ fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{fmt(values[focus])}</span>
        </span>
      </div>
    </div>
  );
}
