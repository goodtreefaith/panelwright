"use client";

// Venn Diagram — single file, no dependencies besides React 18+.
// Copy this file into your app as components/venn-diagram.tsx and render <VennDiagram />.

import { useState } from "react";

const THEME = {
  light: {
    bg: "#ffffff", panel: "#f7f6f3", ink: "#141312", ink2: "#4a4741",
    muted: "#8a857c", line: "#e4e0d8", accent: "#4b5bd6", ok: "#1f8a5b",
    warn: "#b8791a", bad: "#c0453a",
  },
  dark: {
    bg: "#171716", panel: "#201f1e", ink: "#f4f2ed", ink2: "#c4c0b8",
    muted: "#8a857c", line: "#2e2c29", accent: "#8b95ff", ok: "#4ecf9a",
    warn: "#e0ac54", bad: "#f07d70",
  },
};

type Circle = { key: string; label: string; cx: number; cy: number; color: string; total: number };
type Region = { key: string; x: number; y: number; n: number; members: string[] };

const R = 62;
const CIRCLES: Circle[] = [
  { key: "A", label: "Mobile app", cx: 100, cy: 82, color: "#4b5bd6", total: 128 + 42 + 31 + 18 },
  { key: "B", label: "Web dashboard", cx: 168, cy: 82, color: "#1f8a5b", total: 96 + 42 + 27 + 18 },
  { key: "C", label: "API access", cx: 134, cy: 140, color: "#b8791a", total: 74 + 31 + 27 + 18 },
];
const REGIONS: Region[] = [
  { key: "A", x: 70, y: 70, n: 128, members: ["A"] },
  { key: "B", x: 198, y: 70, n: 96, members: ["B"] },
  { key: "C", x: 134, y: 168, n: 74, members: ["C"] },
  { key: "AB", x: 134, y: 62, n: 42, members: ["A", "B"] },
  { key: "AC", x: 101, y: 120, n: 31, members: ["A", "C"] },
  { key: "BC", x: 167, y: 120, n: 27, members: ["B", "C"] },
  { key: "ABC", x: 134, y: 99, n: 18, members: ["A", "B", "C"] },
];

export default function VennDiagram({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<string | null>(null);

  const totalUsers = REGIONS.reduce((a, r) => a + r.n, 0);
  const activeRegion = REGIONS.find((r) => r.key === hover);
  const lit = (c: Circle) => hover === null || (activeRegion ? activeRegion.members.includes(c.key) : hover === c.key);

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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Feature adoption overlap</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: "ui-monospace, monospace" }}>
          {totalUsers} teams
        </span>
      </div>

      <svg width={268} height={210} viewBox="0 0 268 210" style={{ display: "block", margin: "6px auto 0" }}>
        {CIRCLES.map((c) => (
          <circle
            key={c.key}
            cx={c.cx}
            cy={c.cy}
            r={R}
            fill={c.color}
            fillOpacity={lit(c) ? 0.26 : 0.07}
            stroke={c.color}
            strokeWidth={lit(c) ? 1.8 : 1}
            strokeOpacity={lit(c) ? 1 : 0.35}
            style={{ transition: "fill-opacity 0.15s ease, stroke-opacity 0.15s ease" }}
          />
        ))}
        {REGIONS.map((r) => (
          <g key={r.key} onMouseEnter={() => setHover(r.key)} onMouseLeave={() => setHover(null)} style={{ cursor: "default" }}>
            <circle cx={r.x} cy={r.y} r={r.members.length === 1 ? 24 : 14} fill="transparent" />
            <text
              x={r.x}
              y={r.y + 4}
              textAnchor="middle"
              fontSize={r.members.length === 1 ? 15 : 12}
              fontWeight={hover === r.key ? 700 : 600}
              fill={t.ink}
              fontFamily="ui-monospace, monospace"
              style={{ fontVariantNumeric: "tabular-nums", pointerEvents: "none" }}
            >
              {r.n}
            </text>
          </g>
        ))}
      </svg>

      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 4 }}>
        {CIRCLES.map((c) => (
          <span
            key={c.key}
            onMouseEnter={() => setHover(c.key)}
            onMouseLeave={() => setHover(null)}
            style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: t.ink2, cursor: "default" }}
          >
            <span style={{ width: 8, height: 8, borderRadius: 999, background: c.color }} />
            {c.label}
            <span style={{ fontFamily: "ui-monospace, monospace", fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
              {c.total}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
