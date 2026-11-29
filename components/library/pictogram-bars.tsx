"use client";

// Pictogram Bars — single file, no dependencies besides React 18+.
// Copy this file into your app as components/pictogram-bars.tsx and render <PictogramBars />.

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

type Row = { label: string; count: number; color: string };

const ICONS = 10;
const PER_ICON = 250; // each icon = 250 people
const ROWS: Row[] = [
  { label: "Registered", count: 2400, color: "#4b5bd6" },
  { label: "Attended", count: 1850, color: "#1f8a5b" },
  { label: "Completed", count: 1275, color: "#b8791a" },
  { label: "Certified", count: 730, color: "#c0453a" },
];

function Person({ fill, size = 17 }: { fill: string; size?: number }) {
  return (
    <svg width={size} height={size * 1.4} viewBox="0 0 10 14" style={{ flexShrink: 0, display: "block" }}>
      <circle cx="5" cy="3" r="2.6" fill={fill} />
      <path d="M0.8 13.2 C0.8 8.6 2.4 6.4 5 6.4 C7.6 6.4 9.2 8.6 9.2 13.2 Z" fill={fill} />
    </svg>
  );
}

export default function PictogramBars({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number | null>(null);
  const top = ROWS[0].count || 1;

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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Workshop funnel</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: "ui-monospace, monospace" }}>
          1 icon = {PER_ICON}
        </span>
      </div>

      <div style={{ display: "grid", gap: 14, marginTop: 14 }}>
        {ROWS.map((r, i) => {
          const icons = r.count / PER_ICON;
          const pct = (r.count / top) * 100;
          return (
            <div
              key={r.label}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              style={{ opacity: hover === null || hover === i ? 1 : 0.45, transition: "opacity 0.15s ease", cursor: "default" }}
            >
              <div style={{ display: "flex", alignItems: "baseline", marginBottom: 5 }}>
                <span style={{ fontSize: 11.5, color: t.ink2 }}>{r.label}</span>
                <span style={{ marginLeft: "auto", fontFamily: "ui-monospace, monospace", fontSize: 10.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
                  <b style={{ color: t.ink, fontWeight: 550 }}>{r.count.toLocaleString()}</b> · {pct.toFixed(0)}%
                </span>
              </div>
              <div style={{ position: "relative", display: "flex", gap: 3 }}>
                {Array.from({ length: ICONS }, (_, k) => (
                  <Person key={k} fill={t.panel} />
                ))}
                <div style={{ position: "absolute", left: 0, top: 0, display: "flex", gap: 3 }}>
                  {Array.from({ length: ICONS }, (_, k) => {
                    const f = Math.min(Math.max(icons - k, 0), 1);
                    if (f <= 0) return null;
                    return (
                      <div key={k} style={{ width: 17 * f, overflow: "hidden", marginRight: -(17 * (1 - f)) }}>
                        <Person fill={r.color} />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
