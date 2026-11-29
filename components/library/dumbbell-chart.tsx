"use client";

// Dumbbell Chart — single file, no dependencies besides React 18+.
// Copy this file into your app as components/dumbbell-chart.tsx and render <DumbbellChart />.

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

const MONO = "ui-monospace, monospace";

type Row = { label: string; before: number; after: number };

// Page load p75 in seconds, before → after the performance sprint (lower is better)
const ROWS: Row[] = [
  { label: "Home", before: 3.8, after: 1.9 },
  { label: "Pricing", before: 3.1, after: 1.6 },
  { label: "Dashboard", before: 5.4, after: 3.2 },
  { label: "Checkout", before: 4.2, after: 2.1 },
  { label: "Settings", before: 2.6, after: 2.4 },
  { label: "Reports", before: 6.1, after: 3.9 },
];

export default function DumbbellChart({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number | null>(null);

  const labelW = 74;
  const valW = 46;
  const plotW = 340 - 32 - labelW - valW;
  const max = 7;
  const x = (v: number) => (v / max) * plotW;
  const rowH = 28;
  const avgBefore = ROWS.reduce((a, r) => a + r.before, 0) / (ROWS.length || 1);
  const avgAfter = ROWS.reduce((a, r) => a + r.after, 0) / (ROWS.length || 1);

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
      <div style={{ display: "flex", alignItems: "flex-end" }}>
        <div>
          <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>
            Page load p75
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 2 }}>
            <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums" }}>{avgAfter.toFixed(1)}s</span>
            <span style={{ fontSize: 12, color: t.muted, textDecoration: "line-through", fontFamily: MONO }}>{avgBefore.toFixed(1)}s</span>
          </div>
        </div>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 11, color: t.ok, fontVariantNumeric: "tabular-nums" }}>
          −{(((avgBefore - avgAfter) / (avgBefore || 1)) * 100).toFixed(0)}%
        </span>
      </div>

      <div style={{ display: "flex", gap: 14, marginTop: 14, fontSize: 10.5, color: t.muted }}>
        <span style={{ display: "flex", alignItems: "center", gap: 5 }}><span style={{ width: 8, height: 8, borderRadius: 999, border: `2px solid ${t.muted}`, boxSizing: "border-box" }} />Before</span>
        <span style={{ display: "flex", alignItems: "center", gap: 5 }}><span style={{ width: 8, height: 8, borderRadius: 999, background: t.accent }} />After</span>
      </div>

      <div style={{ marginTop: 8 }}>
        {ROWS.map((r, i) => {
          const better = r.after <= r.before;
          const on = hover === i;
          return (
            <div
              key={r.label}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              style={{ display: "flex", alignItems: "center", height: rowH, opacity: hover === null || on ? 1 : 0.4, transition: "opacity 0.15s ease" }}
            >
              <span style={{ width: labelW, fontSize: 11, color: on ? t.ink : t.ink2 }}>{r.label}</span>
              <svg width={plotW} height={rowH} style={{ display: "block", overflow: "visible" }}>
                <line x1="0" x2={plotW} y1={rowH / 2} y2={rowH / 2} stroke={t.line} strokeDasharray="2 3" />
                <line x1={x(r.before)} x2={x(r.after)} y1={rowH / 2} y2={rowH / 2} stroke={better ? t.accent : t.bad} strokeWidth={on ? 3.5 : 2.5} strokeLinecap="round" opacity="0.45" style={{ transition: "stroke-width 0.15s ease" }} />
                <circle cx={x(r.before)} cy={rowH / 2} r={on ? 5.5 : 4.5} fill={t.bg} stroke={t.muted} strokeWidth="2" />
                <circle cx={x(r.after)} cy={rowH / 2} r={on ? 5.5 : 4.5} fill={better ? t.accent : t.bad} />
              </svg>
              <span style={{ width: valW, textAlign: "right", fontFamily: MONO, fontSize: 10.5, color: better ? t.ok : t.bad, fontVariantNumeric: "tabular-nums" }}>
                {better ? "−" : "+"}{Math.abs(r.before - r.after).toFixed(1)}s
              </span>
            </div>
          );
        })}
        <div style={{ display: "flex", paddingLeft: labelW, width: plotW + labelW, justifyContent: "space-between", fontSize: 9, fontFamily: MONO, color: t.muted, marginTop: 2 }}>
          <span>0s</span>
          <span>3.5s</span>
          <span>7s</span>
        </div>
      </div>
    </div>
  );
}
