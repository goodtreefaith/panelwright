"use client";

// Radial Bar Chart — single file, no dependencies besides React 18+.
// Copy this file into your app as components/radial-bar-chart.tsx and render <RadialBarChart />.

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

const MONTHS: string[] = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const RAIN: number[] = [48, 41, 52, 78, 134, 212, 289, 304, 247, 131, 66, 52]; // mm

export default function RadialBarChart({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number | null>(null);

  const size = 236;
  const c = size / 2;
  const inner = 28;
  const outer = 86;
  const max = Math.max(...RAIN, 1);
  const step = (Math.PI * 2) / MONTHS.length;
  const gap = 0.05;
  const pt = (r: number, a: number) => `${(c + Math.cos(a) * r).toFixed(2)},${(c + Math.sin(a) * r).toFixed(2)}`;
  const total = RAIN.reduce((a, v) => a + v, 0);
  const peak = RAIN.indexOf(max);
  const color = (v: number) => (v > 250 ? t.accent : v > 120 ? "#3f9aa8" : "#9bbcc4");

  return (
    <div
      style={{
        width: 320,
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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Monthly rainfall</div>
        <span style={{ marginLeft: "auto", fontSize: 9.5, color: t.muted, fontFamily: MONO }}>Manila · 2025</span>
      </div>

      <svg width={size} height={size} style={{ display: "block", margin: "6px auto 0" }}>
        {[0.25, 0.5, 0.75, 1].map((g) => (
          <circle key={g} cx={c} cy={c} r={inner + (outer - inner) * g} fill="none" stroke={t.line} strokeWidth="0.8" strokeDasharray="2 3" />
        ))}
        {RAIN.map((v, i) => {
          const r = inner + ((outer - inner) * v) / max;
          const a0 = i * step - Math.PI / 2 + gap;
          const a1 = (i + 1) * step - Math.PI / 2 - gap;
          const d = `M ${pt(inner, a0)} L ${pt(r, a0)} A ${r} ${r} 0 0 1 ${pt(r, a1)} L ${pt(inner, a1)} A ${inner} ${inner} 0 0 0 ${pt(inner, a0)} Z`;
          const mid = (a0 + a1) / 2;
          const lr = outer + 14;
          return (
            <g key={MONTHS[i]} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} style={{ cursor: "default" }}>
              <path
                d={d}
                fill={color(v)}
                opacity={hover === null || hover === i ? 1 : 0.3}
                stroke={hover === i ? t.ink : "none"}
                strokeWidth="1"
                style={{ transition: "opacity 0.15s ease" }}
              />
              <text
                x={c + Math.cos(mid) * lr}
                y={c + Math.sin(mid) * lr + 3}
                textAnchor="middle"
                fontSize="9"
                fontFamily={MONO}
                fill={hover === i ? t.ink : t.muted}
              >
                {MONTHS[i].slice(0, 3)}
              </text>
            </g>
          );
        })}
        <circle cx={c} cy={c} r={inner - 3} fill={t.bg} stroke={t.line} />
        <text x={c} y={c - 1} textAnchor="middle" fontSize="13" fontWeight="600" fill={t.ink} fontFamily={MONO}>
          {hover === null ? max : RAIN[hover]}
        </text>
        <text x={c} y={c + 10} textAnchor="middle" fontSize="7.5" fill={t.muted} fontFamily={MONO}>
          {hover === null ? "peak mm" : "mm"}
        </text>
      </svg>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginTop: 8 }}>
        {[
          { k: "Total", v: `${(total / 1000).toFixed(2)} m` },
          { k: "Wettest", v: MONTHS[peak] },
          { k: hover === null ? "Driest" : MONTHS[hover], v: hover === null ? MONTHS[RAIN.indexOf(Math.min(...RAIN))] : `${((RAIN[hover] / (total || 1)) * 100).toFixed(1)}%` },
        ].map((m) => (
          <div key={m.k} style={{ background: t.panel, borderRadius: 8, padding: "7px 10px" }}>
            <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>{m.k}</div>
            <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2, fontVariantNumeric: "tabular-nums" }}>{m.v}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
