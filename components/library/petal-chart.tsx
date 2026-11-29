"use client";

// Petal Chart — single file, no dependencies besides React 18+.
// Copy this file into your app as components/petal-chart.tsx and render <PetalChart />.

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

const SERIES = [
  { label: "Product", value: 92, color: "#0a6c86" },
  { label: "Design", value: 78, color: "#1b7f4c" },
  { label: "Engineering", value: 64, color: "#9a6200" },
  { label: "Marketing", value: 48, color: "#b8322a" },
  { label: "Support", value: 36, color: "#c2611f" },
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
        <text x={cx} y={cy + 3.5} textAnchor="middle" fontSize="9" fill={t.muted} fontFamily='ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace'>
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
            <span style={{ marginLeft: "auto", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 9.5, color: t.muted }}>
              {s.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
