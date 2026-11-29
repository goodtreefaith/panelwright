"use client";

// Stickiness — single file, no dependencies besides React 18+.
// Copy this file into your app as components/stickiness.tsx and render <Stickiness />.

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

// DAU/MAU % by week, last 16 weeks
const SERIES: number[] = [24.1, 24.8, 25.2, 24.9, 25.9, 26.4, 26.1, 27.0, 27.6, 27.3, 28.4, 28.9, 29.5, 29.1, 30.2, 31.2];
const BENCHMARK = 25; // B2B SaaS median

// Small stroke arrow used for trend deltas (0 = up, 180 = down).
function Arrow({ deg = 0, size = 9 }: { deg?: number; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 10 10"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      style={{ display: "inline-block", verticalAlign: "-1px", transform: `rotate(${deg}deg)`, flexShrink: 0 }}
    >
      <path d="M5 8.5V1.8M2 4.6l3-3 3 3" />
    </svg>
  );
}

export default function Stickiness({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [range, setRange] = useState<8 | 16>(16);
  const [hover, setHover] = useState<number | null>(null);

  const data = SERIES.slice(-range);
  const idx = hover ?? data.length - 1;
  const current = data[idx];
  const prev = data[Math.max(idx - 1, 0)];
  const delta = current - prev;

  const w = 316;
  const h = 96;
  const lo = Math.min(...data, BENCHMARK) - 1.5;
  const hi = Math.max(...data, BENCHMARK) + 1.5;
  const X = (i: number) => (i / (data.length - 1 || 1)) * w;
  const Y = (v: number) => h - ((v - lo) / ((hi - lo) || 1)) * (h - 8) - 4;
  const pts = data.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(" ");
  const area = `0,${h} ${pts} ${w},${h}`;

  const above = current - BENCHMARK;
  const dau = Math.round(current * 413);
  const mau = 41206;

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
          <div style={{ fontSize: 12, fontWeight: 600, color: t.ink }}>
            Stickiness · DAU / MAU
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 4 }}>
            <span style={{ fontSize: 34, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
              {current.toFixed(1)}%
            </span>
            <span
              style={{
                fontSize: 11.5,
                fontWeight: 550,
                color: delta >= 0 ? t.ok : t.bad,
                background: `${delta >= 0 ? t.ok : t.bad}14`,
                padding: "1px 6px",
                borderRadius: 5,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              <Arrow deg={delta >= 0 ? 0 : 180} /> {Math.abs(delta).toFixed(1)} pts
            </span>
          </div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 2, background: t.panel, padding: 2, borderRadius: 7 }}>
          {([8, 16] as const).map((r) => (
            <button
              key={r}
              aria-label={`Show last ${r} weeks`}
              onClick={() => {
                setRange(r);
                setHover(null);
              }}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 7px",
                fontSize: 10,
                fontFamily: MONO,
                cursor: "pointer",
                background: range === r ? t.bg : "transparent",
                color: range === r ? t.ink : t.muted,
                boxShadow: range === r ? "0 1px 2px rgba(0,0,0,.08)" : "none",
              }}
            >
              {r}w
            </button>
          ))}
        </div>
      </div>

      <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ display: "block", marginTop: 12 }}>
        <line x1={0} x2={w} y1={Y(BENCHMARK)} y2={Y(BENCHMARK)} stroke={t.muted} strokeDasharray="4 3" strokeWidth={1} />
        <text x={w} y={Y(BENCHMARK) + 11} textAnchor="end" fontSize={8.5} fontFamily={MONO} fill={t.muted}>
          benchmark {BENCHMARK}%
        </text>
        <polygon points={area} fill={t.accent} fillOpacity={0.1} />
        <polyline points={pts} fill="none" stroke={t.accent} strokeWidth={1.9} strokeLinejoin="round" strokeLinecap="round" />
        {data.map((v, i) => (
          <g key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
            <rect x={X(i) - w / data.length / 2} y={0} width={w / data.length} height={h} fill="transparent" />
            {i === idx && (
              <>
                <line x1={X(i)} x2={X(i)} y1={0} y2={h} stroke={t.line} />
                <circle cx={X(i)} cy={Y(v)} r={3.4} fill={t.accent} stroke={t.bg} strokeWidth={1.6} />
              </>
            )}
          </g>
        ))}
      </svg>

      <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 12, paddingTop: 11, borderTop: `1px solid ${t.line}`, fontSize: 10.5, color: t.muted }}>
        <span>
          DAU <b style={{ color: t.ink2, fontWeight: 550, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{dau.toLocaleString()}</b>
        </span>
        <span>
          MAU <b style={{ color: t.ink2, fontWeight: 550, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{mau.toLocaleString()}</b>
        </span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, color: above >= 0 ? t.ok : t.bad, fontVariantNumeric: "tabular-nums" }}>
          {above >= 0 ? "+" : "−"}
          {Math.abs(above).toFixed(1)} vs bench
        </span>
      </div>
    </div>
  );
}
