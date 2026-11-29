"use client";

// Burndown Chart — single file, no dependencies besides React 18+.
// Copy this file into your app as components/burndown-chart.tsx and render <BurndownChart />.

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

const TOTAL = 64;
const DAYS = 10;
const TODAY = 6; // day index (0..10) of the last actual reading
const ACTUAL: number[] = [64, 62, 57, 55, 49, 46, 38]; // points remaining, day 0..6

export default function BurndownChart({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number | null>(null);

  const W = 310;
  const H = 150;
  const pad = { l: 26, r: 6, t: 8, b: 18 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const x = (d: number) => pad.l + (d / DAYS) * iw;
  const y = (v: number) => pad.t + (1 - v / (TOTAL || 1)) * ih;

  const ideal = (d: number) => TOTAL - (TOTAL / DAYS) * d;
  const actualPath = ACTUAL.map((v, d) => `${d === 0 ? "M" : "L"} ${x(d)} ${y(v)}`).join(" ");
  const areaPath = `${actualPath} L ${x(TODAY)} ${y(0)} L ${x(0)} ${y(0)} Z`;

  const remaining = ACTUAL[TODAY];
  const diff = remaining - ideal(TODAY);
  const ahead = diff <= 0;
  const active = hover ?? TODAY;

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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Sprint 24 burndown</div>
        <span style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' }}>
          Nov 17 – Nov 28
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 12 }}>
        <span style={{ fontSize: 30, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          {ACTUAL[active]}
        </span>
        <span style={{ fontSize: 12, color: t.muted }}>pts left · day {active}</span>
        <span
          style={{
            marginLeft: "auto",
            display: "inline-flex",
            alignItems: "center",
            fontSize: 10.5,
            fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
            color: ahead ? t.ok : t.bad,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true" style={{ marginRight: 4 }}>
            <path d={!ahead ? "M4 1 L7.5 7 H0.5 Z" : "M4 7 L7.5 1 H0.5 Z"} fill="currentColor" />
          </svg>
          {Math.abs(diff).toFixed(1)} {ahead ? "ahead" : "behind"}
        </span>
      </div>

      <svg width={W} height={H} style={{ display: "block", marginTop: 8 }}>
        {[0, 0.25, 0.5, 0.75, 1].map((g) => (
          <g key={g}>
            <line x1={pad.l} x2={W - pad.r} y1={y(TOTAL * g)} y2={y(TOTAL * g)} stroke={t.line} strokeWidth="0.8" strokeDasharray="2 3" />
            <text x={pad.l - 5} y={y(TOTAL * g) + 3} textAnchor="end" fontSize="8.5" fill={t.muted} fontFamily='ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace'>
              {Math.round(TOTAL * g)}
            </text>
          </g>
        ))}
        {[0, 2, 4, 6, 8, 10].map((d) => (
          <text key={d} x={x(d)} y={H - 4} textAnchor="middle" fontSize="8.5" fill={t.muted} fontFamily='ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace'>
            D{d}
          </text>
        ))}

        <path d={areaPath} fill={t.accent} opacity="0.1" />
        <line x1={x(0)} y1={y(TOTAL)} x2={x(DAYS)} y2={y(0)} stroke={t.muted} strokeWidth="1.2" strokeDasharray="4 3" />
        <path d={actualPath} fill="none" stroke={t.accent} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />

        <line x1={x(TODAY)} x2={x(TODAY)} y1={pad.t} y2={H - pad.b} stroke={t.warn} strokeWidth="1" strokeDasharray="1 3" />
        <text x={x(TODAY)} y={pad.t + 8} textAnchor="middle" fontSize="8" fill={t.warn} fontFamily='ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' letterSpacing="0.8">
          TODAY
        </text>

        {ACTUAL.map((v, d) => (
          <g key={d} onMouseEnter={() => setHover(d)} onMouseLeave={() => setHover(null)}>
            <circle cx={x(d)} cy={y(v)} r="10" fill="transparent" />
            <circle
              cx={x(d)}
              cy={y(v)}
              r={d === active ? 4.5 : 2.5}
              fill={d === active ? t.bg : t.accent}
              stroke={t.accent}
              strokeWidth="2"
              style={{ transition: "r 0.12s ease" }}
            />
          </g>
        ))}
      </svg>

      <div style={{ display: "flex", gap: 14, marginTop: 10, fontSize: 10.5, color: t.ink2 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ width: 14, height: 2, background: t.accent, borderRadius: 2 }} /> Actual
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ width: 14, borderTop: `2px dashed ${t.muted}` }} /> Ideal
        </span>
        <span style={{ marginLeft: "auto", fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace', fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          {TOTAL - remaining}/{TOTAL} pts done
        </span>
      </div>
    </div>
  );
}
