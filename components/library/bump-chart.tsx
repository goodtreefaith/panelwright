"use client";

// Bump Chart — single file, no dependencies besides React 18+.
// Copy this file into your app as components/bump-chart.tsx and render <BumpChart />.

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

type Entry = { name: string; color: string; ranks: number[] };

const PERIODS: string[] = ["Q4 '25", "Q1", "Q2", "Q3", "Q4 '26"];
const ENTRIES: Entry[] = [
  { name: "Vite", color: "#c2611f", ranks: [3, 2, 2, 1, 1] },
  { name: "Next", color: "#0a6c86", ranks: [1, 1, 1, 2, 2] },
  { name: "Astro", color: "#b8322a", ranks: [5, 5, 4, 3, 3] },
  { name: "Remix", color: "#9a6200", ranks: [2, 3, 3, 4, 5] },
  { name: "Svelte", color: "#1b7f4c", ranks: [4, 4, 5, 5, 4] },
];

export default function BumpChart({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<string | null>("Vite");

  const W = 310;
  const H = 188;
  const left = 46;
  const right = 46;
  const top = 26;
  const rowH = (H - top - 10) / (ENTRIES.length - 1);
  const x = (i: number) => left + (i / (PERIODS.length - 1)) * (W - left - right);
  const y = (rank: number) => top + (rank - 1) * rowH;

  const path = (ranks: number[]) => {
    let d = `M ${x(0)} ${y(ranks[0])}`;
    for (let i = 1; i < ranks.length; i++) {
      const mx = (x(i - 1) + x(i)) / 2;
      d += ` C ${mx} ${y(ranks[i - 1])}, ${mx} ${y(ranks[i])}, ${x(i)} ${y(ranks[i])}`;
    }
    return d;
  };

  const order = ENTRIES.filter((e) => e.name !== hover).concat(ENTRIES.filter((e) => e.name === hover));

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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Framework popularity rank</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
          survey, n=8.4k
        </span>
      </div>

      <svg width={W} height={H} style={{ display: "block", marginTop: 8 }}>
        {PERIODS.map((p, i) => (
          <g key={p}>
            <line x1={x(i)} x2={x(i)} y1={top - 8} y2={H - 6} stroke={t.line} strokeWidth="0.8" strokeDasharray="2 3" />
            <text x={x(i)} y={10} textAnchor="middle" fontSize="8.5" fill={t.muted} fontFamily='ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace'>
              {p}
            </text>
          </g>
        ))}
        {order.map((e) => {
          const on = hover === null || hover === e.name;
          const last = e.ranks.length - 1;
          return (
            <g
              key={e.name}
              onMouseEnter={() => setHover(e.name)}
              onMouseLeave={() => setHover(null)}
              opacity={on ? 1 : 0.22}
              style={{ transition: "opacity 0.15s ease", cursor: "default" }}
            >
              <path d={path(e.ranks)} fill="none" stroke="transparent" strokeWidth="14" />
              <path d={path(e.ranks)} fill="none" stroke={e.color} strokeWidth={hover === e.name ? 3.4 : 2.4} strokeLinecap="round" />
              {e.ranks.map((r, i) => (
                <g key={i}>
                  <circle cx={x(i)} cy={y(r)} r="8.5" fill={e.color} stroke={t.bg} strokeWidth="2" />
                  <text x={x(i)} y={y(r) + 3.2} textAnchor="middle" fontSize="9" fontWeight="600" fill="#ffffff" fontFamily='ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace'>
                    {r}
                  </text>
                </g>
              ))}
              <text x={left - 14} y={y(e.ranks[0]) + 3} textAnchor="end" fontSize="9.5" fill={t.ink2}>
                {e.name}
              </text>
              <text x={x(last) + 14} y={y(e.ranks[last]) + 3} textAnchor="start" fontSize="9.5" fill={t.ink2}>
                {e.name}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
