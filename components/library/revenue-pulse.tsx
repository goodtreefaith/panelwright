"use client";

// Revenue Pulse — single file, no dependencies besides React 18+.
// Copy this file into your app as components/revenue-pulse.tsx and render <RevenuePulse />.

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

const SERIES = [186, 188, 191, 190, 197, 203, 201, 209, 214, 212, 221, 228];
const PLANS = [
  { name: "Team", value: 9820, color: "#4b5bd6" },
  { name: "Growth", value: 6410, color: "#1f8a5b" },
  { name: "Scale", value: 4210, color: "#b8791a" },
  { name: "Starter", value: 1980, color: "#8a857c" },
];

export default function RevenuePulse({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [range, setRange] = useState<"3m" | "6m" | "12m">("12m");
  const current = SERIES[SERIES.length - 1] * 1000;
  const prev = SERIES[SERIES.length - 2] * 1000;
  const delta = ((current - prev) / prev) * 100;

  const w = 320;
  const h = 78;
  const min = Math.min(...SERIES);
  const max = Math.max(...SERIES);
  const pts = SERIES.map((v, i) => {
    const x = (i / (SERIES.length - 1)) * w;
    const y = h - ((v - min) / (max - min || 1)) * (h - 8) - 4;
    return [x, y] as const;
  });
  const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `0,${h} ${line} ${w},${h}`;
  const total = PLANS.reduce((a, p) => a + p.value, 0);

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
          <div style={{ fontSize: 10.5, letterSpacing: "0.12em", textTransform: "uppercase", color: t.muted, fontFamily: "ui-monospace, monospace" }}>
            Monthly recurring revenue
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 3 }}>
            <span style={{ fontSize: 27, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
              ${(current / 1000).toFixed(0)}k
            </span>
            <span
              style={{
                fontSize: 11.5,
                fontWeight: 550,
                color: delta >= 0 ? t.ok : t.bad,
                background: `${delta >= 0 ? t.ok : t.bad}14`,
                padding: "1px 6px",
                borderRadius: 5,
              }}
            >
              {delta >= 0 ? "▲" : "▼"} {Math.abs(delta).toFixed(1)}%
            </span>
          </div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 2, background: t.panel, padding: 2, borderRadius: 7 }}>
          {(["3m", "6m", "12m"] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 7px",
                fontSize: 10,
                fontFamily: "ui-monospace, monospace",
                cursor: "pointer",
                background: range === r ? t.bg : "transparent",
                color: range === r ? t.ink : t.muted,
                boxShadow: range === r ? "0 1px 2px rgba(0,0,0,.08)" : "none",
              }}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ marginTop: 12, display: "block" }} preserveAspectRatio="none">
        <defs>
          <linearGradient id="rpfill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={t.accent} stopOpacity="0.26" />
            <stop offset="100%" stopColor={t.accent} stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points={area} fill="url(#rpfill)" />
        <polyline points={line} fill="none" stroke={t.accent} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="3.2" fill={t.accent} stroke={t.bg} strokeWidth="1.6" />
      </svg>

      <div style={{ marginTop: 14, display: "grid", gap: 7 }}>
        {PLANS.map((p) => (
          <div key={p.name} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 11.5 }}>
            <span style={{ width: 7, height: 7, borderRadius: 2, background: p.color }} />
            <span style={{ color: t.ink2, width: 52 }}>{p.name}</span>
            <div style={{ flex: 1, height: 4, borderRadius: 999, background: t.panel, overflow: "hidden" }}>
              <div style={{ width: `${(p.value / total) * 100}%`, height: "100%", background: p.color, borderRadius: 999 }} />
            </div>
            <span style={{ fontFamily: "ui-monospace, monospace", fontSize: 10.5, color: t.muted, fontVariantNumeric: "tabular-nums", width: 46, textAlign: "right" }}>
              ${(p.value / 1000).toFixed(1)}k
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
