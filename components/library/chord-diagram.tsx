"use client";

// Chord Diagram — single file, no dependencies besides React 18+.
// Copy this file into your app as components/chord-diagram.tsx and render <ChordDiagram />.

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

const NAMES: string[] = ["Design", "Eng", "Product", "Sales", "Support"];
const COLORS: string[] = ["#4b5bd6", "#1f8a5b", "#b8791a", "#c0453a", "#7a6fd6"];
// Symmetric matrix: hand-offs per month between teams.
const M: number[][] = [
  [0, 18, 24, 4, 6],
  [18, 0, 22, 8, 16],
  [24, 22, 0, 14, 10],
  [4, 8, 14, 0, 20],
  [6, 16, 10, 20, 0],
];

export default function ChordDiagram({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number | null>(null);

  const size = 210;
  const c = size / 2;
  const rOut = 92;
  const rIn = 82;
  const pad = 0.07;

  const totals = M.map((row) => row.reduce((a, b) => a + b, 0));
  const grand = totals.reduce((a, b) => a + b, 0) || 1;
  const usable = Math.PI * 2 - pad * M.length;
  const k = usable / grand;

  const starts: number[] = [];
  let acc = -Math.PI / 2;
  totals.forEach((tot) => {
    starts.push(acc);
    acc += tot * k + pad;
  });

  const pt = (r: number, a: number) => `${(c + Math.cos(a) * r).toFixed(2)},${(c + Math.sin(a) * r).toFixed(2)}`;

  // sub-arc [a0,a1] for flow i -> j
  const sub = (i: number, j: number): [number, number] => {
    let off = 0;
    for (let q = 0; q < j; q++) off += M[i][q];
    const a0 = starts[i] + off * k;
    return [a0, a0 + M[i][j] * k];
  };

  const ribbons: { i: number; j: number; d: string }[] = [];
  for (let i = 0; i < M.length; i++) {
    for (let j = i + 1; j < M.length; j++) {
      if (!M[i][j]) continue;
      const [s0, s1] = sub(i, j);
      const [t0, t1] = sub(j, i);
      const d = `M ${pt(rIn, s0)} A ${rIn} ${rIn} 0 0 1 ${pt(rIn, s1)} Q ${c},${c} ${pt(rIn, t0)} A ${rIn} ${rIn} 0 0 1 ${pt(rIn, t1)} Q ${c},${c} ${pt(rIn, s0)} Z`;
      ribbons.push({ i, j, d });
    }
  }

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
        display: "flex",
        alignItems: "center",
        gap: 8,
      }}
    >
      <svg width={size} height={size} style={{ flexShrink: 0, marginLeft: -6 }}>
        {ribbons.map((r) => {
          const on = hover === null || hover === r.i || hover === r.j;
          return (
            <path
              key={`${r.i}-${r.j}`}
              d={r.d}
              fill={COLORS[r.i]}
              stroke={COLORS[r.i]}
              strokeWidth="0.6"
              opacity={on ? (hover === null ? 0.42 : 0.7) : 0.07}
              style={{ transition: "opacity 0.15s ease" }}
            />
          );
        })}
        {M.map((_, i) => {
          const a0 = starts[i];
          const a1 = starts[i] + totals[i] * k;
          const d = `M ${pt(rOut, a0)} A ${rOut} ${rOut} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${pt(rOut, a1)} L ${pt(rIn + 2, a1)} A ${rIn + 2} ${rIn + 2} 0 ${a1 - a0 > Math.PI ? 1 : 0} 0 ${pt(rIn + 2, a0)} Z`;
          return (
            <path
              key={NAMES[i]}
              d={d}
              fill={COLORS[i]}
              opacity={hover === null || hover === i ? 1 : 0.35}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              style={{ transition: "opacity 0.15s ease", cursor: "default" }}
            />
          );
        })}
      </svg>

      <div style={{ display: "grid", gap: 5, flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.12em", color: t.muted, fontFamily: "ui-monospace, monospace", marginBottom: 2 }}>
          Hand-offs / mo
        </div>
        {NAMES.map((n, i) => (
          <div
            key={n}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontSize: 11,
              opacity: hover === null || hover === i ? 1 : 0.45,
              cursor: "default",
            }}
          >
            <span style={{ width: 7, height: 7, borderRadius: 2, background: COLORS[i] }} />
            <span style={{ color: t.ink2 }}>{n}</span>
            <span style={{ marginLeft: "auto", fontFamily: "ui-monospace, monospace", fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
              {totals[i]}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
