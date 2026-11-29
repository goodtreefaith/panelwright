"use client";

// Petal Chart — single file, no dependencies besides React 18+.
// Copy this file into your app as components/petal-chart.tsx and render <PetalChart />.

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

const SERIES = [
  { label: "Product", value: 92, color: "#4b5bd6" },
  { label: "Design", value: 78, color: "#1f8a5b" },
  { label: "Engineering", value: 64, color: "#b8791a" },
  { label: "Marketing", value: 48, color: "#c0453a" },
  { label: "Support", value: 36, color: "#7a6fd6" },
  { label: "Ops", value: 58, color: "#3f9aa8" },
];

export default function PetalChart({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number | null>(null);

  const size = 190;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 82;
  const inner = 14;
  const step = (Math.PI * 2) / SERIES.length;
  const gap = 0.055;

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
        display: "flex",
        alignItems: "center",
        gap: 10,
      }}
    >
      <svg width={size} height={size} style={{ flexShrink: 0 }}>
        {[0.25, 0.5, 0.75, 1].map((g) => (
          <circle key={g} cx={cx} cy={cy} r={inner + (maxR - inner) * g} fill="none" stroke={t.line} strokeWidth="0.8" strokeDasharray="2 3" />
        ))}
        {SERIES.map((s, i) => {
          const r = inner + ((maxR - inner) * s.value) / 100;
          const a0 = i * step - Math.PI / 2 + gap;
          const a1 = (i + 1) * step - Math.PI / 2 - gap;
          const p = (rad: number, ang: number) => `${(cx + Math.cos(ang) * rad).toFixed(2)},${(cy + Math.sin(ang) * rad).toFixed(2)}`;
          const d = `M ${p(inner, a0)} A ${inner} ${inner} 0 0 1 ${p(inner, a1)} L ${p(r, a1)} A ${r} ${r} 0 0 0 ${p(inner, a0)} Z`;
          // Use a rounded petal: arc out along outer radius then back.
          const petal = `M ${p(inner, a0)} L ${p(r, a0)} A ${r} ${r} 0 0 1 ${p(r, a1)} L ${p(inner, a1)} A ${inner} ${inner} 0 0 0 ${p(inner, a0)} Z`;
          return (
            <path
              key={s.label}
              d={petal}
              fill={s.color}
              opacity={hover === null || hover === i ? 0.9 : 0.28}
              stroke={hover === i ? t.bg : "none"}
              strokeWidth="1.2"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              style={{ transition: "opacity 0.15s ease", cursor: "default" }}
            />
          );
        })}
        <circle cx={cx} cy={cy} r={inner - 2} fill={t.bg} stroke={t.line} strokeWidth="0.8" />
        <text x={cx} y={cy + 3.5} textAnchor="middle" fontSize="9" fill={t.muted} fontFamily="ui-monospace, monospace">
          {hover === null ? "100" : SERIES[hover].value}
        </text>
      </svg>

      <div style={{ display: "grid", gap: 5, flex: 1, minWidth: 0 }}>
        {SERIES.map((s, i) => (
          <div
            key={s.label}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontSize: 10.5,
              opacity: hover === null || hover === i ? 1 : 0.45,
              cursor: "default",
            }}
          >
            <span style={{ width: 7, height: 7, borderRadius: "2px 2px 0 0", background: s.color }} />
            <span style={{ color: t.ink2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {s.label}
            </span>
            <span style={{ marginLeft: "auto", fontFamily: "ui-monospace, monospace", fontSize: 9.5, color: t.muted }}>
              {s.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
