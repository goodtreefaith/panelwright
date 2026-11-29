"use client";

// Stream Graph — single file, no dependencies besides React 18+.
// Copy this file into your app as components/stream-graph.tsx and render <StreamGraph />.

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

type Series = { label: string; color: string; v: number[] };

const MONTHS: string[] = ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan"];
const SERIES: Series[] = [
  { label: "Organic", color: "#0a6c86", v: [22, 28, 36, 44, 40, 34, 38, 46] },
  { label: "Referral", color: "#1b7f4c", v: [14, 18, 16, 22, 30, 36, 30, 24] },
  { label: "Paid", color: "#9a6200", v: [10, 12, 20, 24, 18, 14, 20, 28] },
  { label: "Direct", color: "#b8322a", v: [8, 10, 9, 12, 16, 20, 18, 14] },
];

// Smooth path through points using midpoint cubic curves.
function smooth(pts: [number, number][]): string {
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const mx = (pts[i - 1][0] + pts[i][0]) / 2;
    d += ` C ${mx} ${pts[i - 1][1]}, ${mx} ${pts[i][1]}, ${pts[i][0]} ${pts[i][1]}`;
  }
  return d;
}

export default function StreamGraph({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number | null>(null);

  const W = 310;
  const H = 150;
  const n = MONTHS.length;
  const xs = MONTHS.map((_, i) => (i / (n - 1)) * W);
  const totals = MONTHS.map((_, i) => SERIES.reduce((a, s) => a + s.v[i], 0));
  const maxTotal = Math.max(...totals) || 1;
  const scale = (H - 16) / maxTotal;

  // Centered baseline (wiggle-free "silhouette" offset).
  const base = totals.map((tot) => (H - tot * scale) / 2);

  const layers = SERIES.map((_, si) => {
    const top: [number, number][] = [];
    const bot: [number, number][] = [];
    MONTHS.forEach((_, i) => {
      const before = SERIES.slice(0, si).reduce((a, s) => a + s.v[i], 0);
      const y0 = base[i] + before * scale;
      const y1 = y0 + SERIES[si].v[i] * scale;
      top.push([xs[i], y0]);
      bot.push([xs[i], y1]);
    });
    const botRev = [...bot].reverse();
    const d = `${smooth(top)} L ${botRev[0][0]} ${botRev[0][1]} ${smooth(botRev).replace(/^M [^C]+/, "")} Z`;
    return d;
  });

  return (
    <div
      style={{
        width: 344,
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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Traffic by channel</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
          sessions · k
        </span>
      </div>

      <svg width={W} height={H} style={{ display: "block", marginTop: 12, overflow: "visible" }}>
        {xs.map((x, i) => (
          <line key={i} x1={x} x2={x} y1={0} y2={H} stroke={t.line} strokeWidth="0.8" strokeDasharray="2 3" />
        ))}
        {layers.map((d, i) => (
          <path
            key={SERIES[i].label}
            d={d}
            fill={SERIES[i].color}
            opacity={hover === null || hover === i ? 0.88 : 0.22}
            stroke={t.bg}
            strokeWidth="1"
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            style={{ transition: "opacity 0.15s ease", cursor: "default" }}
          />
        ))}
      </svg>

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
        {MONTHS.map((m) => (
          <span key={m} style={{ fontSize: 9.5, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
            {m}
          </span>
        ))}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 14px", marginTop: 12 }}>
        {SERIES.map((s, i) => (
          <div
            key={s.label}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontSize: 11,
              color: t.ink2,
              opacity: hover === null || hover === i ? 1 : 0.45,
              cursor: "default",
            }}
          >
            <span style={{ width: 8, height: 8, borderRadius: 2, background: s.color }} />
            {s.label}
            <span style={{ fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
              {s.v[n - 1]}k
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
