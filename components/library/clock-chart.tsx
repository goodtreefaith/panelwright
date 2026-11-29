"use client";

// Clock Chart — single file, no dependencies besides React 18+.
// Copy this file into your app as components/clock-chart.tsx and render <ClockChart />.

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

// commits per hour, 00..23
const HOURS: number[] = [1, 0, 0, 0, 0, 1, 2, 5, 11, 18, 24, 21, 9, 13, 22, 27, 25, 17, 8, 5, 7, 9, 6, 3];

export default function ClockChart({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number | null>(null);

  const size = 200;
  const c = size / 2;
  const inner = 38;
  const outer = 92;
  const max = Math.max(...HOURS) || 1;
  const total = HOURS.reduce((a, b) => a + b, 0);
  const peakHour = HOURS.indexOf(max);
  const step = (Math.PI * 2) / 24;
  const gap = 0.025;

  const pt = (r: number, a: number) => `${(c + Math.cos(a) * r).toFixed(2)},${(c + Math.sin(a) * r).toFixed(2)}`;
  const label = (h: number) => `${String(h).padStart(2, "0")}:00`;
  const shown = hover ?? peakHour;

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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Activity by hour</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: "ui-monospace, monospace" }}>
          {total} commits · 30d
        </span>
      </div>

      <div style={{ display: "grid", placeItems: "center", marginTop: 6 }}>
        <svg width={size} height={size}>
          {[0.5, 1].map((g) => (
            <circle key={g} cx={c} cy={c} r={inner + (outer - inner) * g} fill="none" stroke={t.line} strokeWidth="0.8" strokeDasharray="2 3" />
          ))}
          {HOURS.map((v, h) => {
            const a0 = h * step - Math.PI / 2 + gap;
            const a1 = (h + 1) * step - Math.PI / 2 - gap;
            const r = inner + ((outer - inner) * v) / max;
            const rr = Math.max(r, inner + 1.5);
            const d = `M ${pt(inner, a0)} L ${pt(rr, a0)} A ${rr} ${rr} 0 0 1 ${pt(rr, a1)} L ${pt(inner, a1)} A ${inner} ${inner} 0 0 0 ${pt(inner, a0)} Z`;
            const night = h < 6 || h >= 21;
            const color = night ? t.muted : v / max > 0.75 ? t.accent : "#7a6fd6";
            return (
              <path
                key={h}
                d={d}
                fill={color}
                opacity={hover === null ? (night ? 0.5 : 0.85) : hover === h ? 1 : 0.25}
                onMouseEnter={() => setHover(h)}
                onMouseLeave={() => setHover(null)}
                style={{ transition: "opacity 0.15s ease", cursor: "default" }}
              />
            );
          })}
          {[0, 6, 12, 18].map((h) => {
            const a = h * step - Math.PI / 2 + step / 2;
            const lr = outer + 4;
            return (
              <text
                key={h}
                x={c + Math.cos(a) * lr}
                y={c + Math.sin(a) * lr + 3}
                textAnchor="middle"
                fontSize="8.5"
                fill={t.muted}
                fontFamily="ui-monospace, monospace"
              >
                {String(h).padStart(2, "0")}
              </text>
            );
          })}
          <text x={c} y={c - 2} textAnchor="middle" fontSize="20" fontWeight="600" fill={t.ink} style={{ fontVariantNumeric: "tabular-nums" }}>
            {HOURS[shown]}
          </text>
          <text x={c} y={c + 12} textAnchor="middle" fontSize="8.5" fill={t.muted} fontFamily="ui-monospace, monospace" letterSpacing="0.8">
            {label(shown)}
          </text>
        </svg>
      </div>

      <div style={{ display: "flex", gap: 14, marginTop: 4, fontSize: 10.5, color: t.ink2 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ width: 8, height: 8, borderRadius: 2, background: t.accent }} /> Peak
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ width: 8, height: 8, borderRadius: 2, background: t.muted, opacity: 0.6 }} /> Off-hours
        </span>
        <span style={{ marginLeft: "auto", fontFamily: "ui-monospace, monospace", fontSize: 10, color: t.muted }}>
          peak {label(peakHour)}
        </span>
      </div>
    </div>
  );
}
