"use client";

// Spiral Timeline — single file, no dependencies besides React 18+.
// Copy this file into your app as components/spiral-timeline.tsx and render <SpiralTimeline />.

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

type Ev = { week: number; x: number; y: number; n: number; r: number };

const WEEKS = 156; // three years, one turn per year
const MONTHS: string[] = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const SIZE = 216;
const C = SIZE / 2;

// Deterministic pseudo-random so SSR and client match.
const rnd = (i: number): number => {
  const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
};

const EVENTS: Ev[] = Array.from({ length: WEEKS }, (_, w) => {
  const a = (w / 52) * Math.PI * 2 - Math.PI / 2;
  const rad = 22 + (w / WEEKS) * 78;
  const season = 1 + 0.6 * Math.sin((w / 52) * Math.PI * 2 + 1.2);
  const n = Math.round((2 + rnd(w) * 12) * season * (1 + w / 200));
  return { week: w, x: C + Math.cos(a) * rad, y: C + Math.sin(a) * rad, n, r: 1.6 + Math.min(n, 24) / 6 };
});

const MAX = Math.max(...EVENTS.map((e) => e.n)) || 1;

const label = (w: number): string => `${MONTHS[Math.floor(((w % 52) / 52) * 12)]} ${2024 + Math.floor(w / 52)}`;

export default function SpiralTimeline({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number | null>(null);

  const total = EVENTS.reduce((a, e) => a + e.n, 0);
  const busiest = EVENTS.reduce((a, e) => (e.n > a.n ? e : a), EVENTS[0]);
  const shown = hover !== null ? EVENTS[hover] : busiest;

  const spine = EVENTS.map((e, i) => `${i === 0 ? "M" : "L"} ${e.x.toFixed(1)} ${e.y.toFixed(1)}`).join(" ");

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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Support tickets, 3 years</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
          1 dot = 1 week
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
        <svg width={SIZE} height={SIZE} style={{ flexShrink: 0, marginLeft: -4 }}>
          {[0, 3, 6, 9].map((m) => {
            const a = (m / 12) * Math.PI * 2 - Math.PI / 2;
            return (
              <g key={m}>
                <line x1={C} y1={C} x2={C + Math.cos(a) * 102} y2={C + Math.sin(a) * 102} stroke={t.line} strokeWidth="0.8" strokeDasharray="2 3" />
                <text x={C + Math.cos(a) * 106} y={C + Math.sin(a) * 106 + 3} textAnchor="middle" fontSize="8" fill={t.muted} fontFamily='ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace'>
                  {MONTHS[m]}
                </text>
              </g>
            );
          })}
          <path d={spine} fill="none" stroke={t.line} strokeWidth="1" />
          {EVENTS.map((e) => (
            <circle
              key={e.week}
              cx={e.x}
              cy={e.y}
              r={hover === e.week ? e.r + 1.8 : e.r}
              fill={t.accent}
              opacity={0.25 + (e.n / MAX) * 0.75}
              stroke={hover === e.week ? t.ink : "none"}
              strokeWidth="1.2"
              onMouseEnter={() => setHover(e.week)}
              onMouseLeave={() => setHover(null)}
              style={{ cursor: "default" }}
            />
          ))}
          <circle cx={C} cy={C} r="3" fill={t.ink} />
        </svg>

        <div style={{ display: "grid", gap: 10, minWidth: 0, flex: 1 }}>
          <div>
            <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.12em", color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
              {hover === null ? "Busiest week" : "Week"}
            </div>
            <div style={{ fontSize: 26, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", lineHeight: 1.15 }}>
              {shown.n}
            </div>
            <div style={{ fontSize: 10, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>{label(shown.week)}</div>
          </div>
          <div>
            <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.12em", color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
              Total
            </div>
            <div style={{ fontSize: 14, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{total.toLocaleString()}</div>
          </div>
          <div style={{ fontSize: 9.5, color: t.muted, lineHeight: 1.4 }}>Centre is Jan 2024. Each turn is one year.</div>
        </div>
      </div>
    </div>
  );
}
