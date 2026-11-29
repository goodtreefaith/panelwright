"use client";

// Parallel Coordinates — single file, no dependencies besides React 18+.
// Copy this file into your app as components/parallel-coordinates.tsx and render <ParallelCoordinates />.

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

type Axis = { key: string; label: string; unit: string; min: number; max: number };
type Row = { name: string; v: number[] };

const AXES: Axis[] = [
  { key: "hp", label: "Power", unit: "hp", min: 100, max: 700 },
  { key: "acc", label: "0–60", unit: "s", min: 2, max: 9 },
  { key: "mpg", label: "Economy", unit: "mpg", min: 15, max: 55 },
  { key: "wt", label: "Weight", unit: "kg", min: 1000, max: 2400 },
];
const ROWS: Row[] = [
  { name: "Aero GT", v: [640, 2.9, 19, 1640] },
  { name: "City E", v: [180, 7.8, 52, 1180] },
  { name: "Roadster S", v: [330, 4.7, 31, 1320] },
  { name: "Grand Tourer", v: [510, 3.8, 24, 1790] },
  { name: "Compact R", v: [250, 6.1, 38, 1240] },
  { name: "Wagon XL", v: [390, 5.2, 27, 2210] },
  { name: "Hybrid Z", v: [290, 5.6, 47, 1530] },
  { name: "Trail 4x4", v: [420, 6.4, 18, 2340] },
];
const COLORS: string[] = ["#0a6c86", "#1b7f4c", "#9a6200", "#b8322a", "#c2611f", "#3f9aa8", "#6f7c82", "#d6568a"];

export default function ParallelCoordinates({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [sel, setSel] = useState<number>(0);

  const W = 310;
  const H = 168;
  const padX = 30;
  const top = 26;
  const bot = H - 14;
  const axisX = (i: number) => padX + (i / (AXES.length - 1)) * (W - padX * 2);
  const ny = (ai: number, v: number) => {
    const a = AXES[ai];
    const f = (v - a.min) / (a.max - a.min || 1);
    // 0-60 time: lower is better → flip so "better" is always up
    const g = a.key === "acc" || a.key === "wt" ? 1 - f : f;
    return bot - g * (bot - top);
  };

  const order = ROWS.map((_, i) => i).filter((i) => i !== sel).concat(sel);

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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Vehicle comparison</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
          up = better
        </span>
      </div>

      <svg width={W} height={H} style={{ display: "block", marginTop: 8 }}>
        {order.map((ri) => {
          const r = ROWS[ri];
          const on = ri === sel;
          const pts = r.v.map((v, ai) => `${axisX(ai)},${ny(ai, v)}`).join(" ");
          return (
            <polyline
              key={r.name}
              points={pts}
              fill="none"
              stroke={on ? COLORS[ri] : t.muted}
              strokeWidth={on ? 2.4 : 1.2}
              strokeLinejoin="round"
              strokeLinecap="round"
              opacity={on ? 1 : 0.35}
              onMouseEnter={() => setSel(ri)}
              style={{ cursor: "pointer", transition: "opacity 0.15s ease" }}
            />
          );
        })}
        {AXES.map((a, i) => (
          <g key={a.key}>
            <line x1={axisX(i)} x2={axisX(i)} y1={top} y2={bot} stroke={t.line} strokeWidth="1.5" />
            <text x={axisX(i)} y={12} textAnchor="middle" fontSize="9" fill={t.muted} fontFamily='ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' letterSpacing="0.8">
              {a.label.toUpperCase()}
            </text>
            <circle cx={axisX(i)} cy={ny(i, ROWS[sel].v[i])} r="4" fill={t.bg} stroke={COLORS[sel]} strokeWidth="2" />
          </g>
        ))}
      </svg>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 10px", marginTop: 8 }}>
        {ROWS.map((r, i) => (
          <button
            key={r.name}
            aria-label={`Highlight ${r.name}`}
            onClick={() => setSel(i)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              fontSize: 10.5,
              padding: "2px 7px",
              borderRadius: 999,
              border: `1px solid ${sel === i ? COLORS[i] : t.line}`,
              background: sel === i ? t.panel : "transparent",
              color: sel === i ? t.ink : t.muted,
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: 999, background: COLORS[i] }} />
            {r.name}
          </button>
        ))}
      </div>

      <div
        style={{
          marginTop: 10,
          paddingTop: 10,
          borderTop: `1px solid ${t.line}`,
          display: "flex",
          justifyContent: "space-between",
          fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
          fontSize: 10,
          color: t.muted,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {AXES.map((a, i) => (
          <span key={a.key}>
            <b style={{ color: t.ink, fontWeight: 550 }}>{ROWS[sel].v[i]}</b> {a.unit}
          </span>
        ))}
      </div>
    </div>
  );
}
