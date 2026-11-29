"use client";

// NPS Gauge — single file, no dependencies besides React 18+.
// Copy this file into your app as components/nps-gauge.tsx and render <NpsGauge />.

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

const PERIODS: Record<string, { label: string; promoters: number; passives: number; detractors: number; prev: number }> = {
  q3: { label: "Q3", promoters: 412, passives: 188, detractors: 96, prev: 41 },
  q4: { label: "Q4", promoters: 468, passives: 171, detractors: 79, prev: 46 },
};

function polar(cx: number, cy: number, r: number, deg: number): [number, number] {
  const rad = (Math.PI * deg) / 180;
  return [cx + r * Math.cos(rad), cy - r * Math.sin(rad)];
}

function arc(cx: number, cy: number, r: number, from: number, to: number): string {
  const [x1, y1] = polar(cx, cy, r, from);
  const [x2, y2] = polar(cx, cy, r, to);
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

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

export default function NpsGauge({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [period, setPeriod] = useState<"q3" | "q4">("q4");
  const p = PERIODS[period];
  const n = p.promoters + p.passives + p.detractors;
  const score = Math.round(((p.promoters - p.detractors) / (n || 1)) * 100);
  const delta = score - p.prev;

  // gauge spans -100 (180deg, left) to +100 (0deg, right)
  const cx = 130;
  const cy = 116;
  const r = 92;
  const angle = 180 - ((score + 100) / 200) * 180;
  const [nx, ny] = polar(cx, cy, r - 14, angle);
  const zones: { from: number; to: number; color: string }[] = [
    { from: 180, to: 120, color: t.bad },
    { from: 118, to: 62, color: t.warn },
    { from: 60, to: 0, color: t.ok },
  ];

  const splits = [
    { key: "Promoters", sub: "9–10", v: p.promoters, color: t.ok },
    { key: "Passives", sub: "7–8", v: p.passives, color: t.warn },
    { key: "Detractors", sub: "0–6", v: p.detractors, color: t.bad },
  ];

  return (
    <div
      style={{
        width: 316,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center" }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: t.ink }}>
          Net promoter score
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 2, background: t.panel, padding: 2, borderRadius: 7 }}>
          {(["q3", "q4"] as const).map((k) => (
            <button
              key={k}
              aria-label={`Show ${PERIODS[k].label}`}
              onClick={() => setPeriod(k)}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 8px",
                fontSize: 10,
                fontFamily: MONO,
                cursor: "pointer",
                background: period === k ? t.bg : "transparent",
                color: period === k ? t.ink : t.muted,
                boxShadow: period === k ? "0 1px 2px rgba(0,0,0,.08)" : "none",
              }}
            >
              {PERIODS[k].label}
            </button>
          ))}
        </div>
      </div>

      <svg width="100%" viewBox="0 0 260 138" style={{ display: "block", marginTop: 8 }}>
        <path d={arc(cx, cy, r, 180, 0)} fill="none" stroke={t.panel} strokeWidth={14} strokeLinecap="round" />
        {zones.map((z) => (
          <path key={z.color + z.from} d={arc(cx, cy, r, z.from, z.to)} fill="none" stroke={z.color} strokeWidth={14} opacity={0.82} />
        ))}
        {[-100, -50, 0, 50, 100].map((v) => {
          const a = 180 - ((v + 100) / 200) * 180;
          const [x1, y1] = polar(cx, cy, r + 12, a);
          const [x2, y2] = polar(cx, cy, r + 17, a);
          const [lx, ly] = polar(cx, cy, r + 27, a);
          return (
            <g key={v}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={t.muted} strokeWidth={1} />
              <text x={lx} y={ly + 3} textAnchor="middle" fontSize={8.5} fontFamily={MONO} fill={t.muted}>
                {v > 0 ? `+${v}` : v}
              </text>
            </g>
          );
        })}
        <line
          x1={cx}
          y1={cy}
          x2={nx}
          y2={ny}
          stroke={t.ink}
          strokeWidth={2.4}
          strokeLinecap="round"
          style={{ transition: "all .4s ease" }}
        />
        <circle cx={cx} cy={cy} r={6} fill={t.ink} />
        <circle cx={cx} cy={cy} r={2.4} fill={t.bg} />
        <text x={cx} y={cy - 30} textAnchor="middle" fontSize={32} fontWeight={600} fill={t.ink} style={{ fontVariantNumeric: "tabular-nums", letterSpacing: "-0.03em" }}>
          {score}
        </text>
      </svg>

      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 8, marginTop: -2 }}>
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
          <Arrow deg={delta >= 0 ? 0 : 180} /> {Math.abs(delta)} pts
        </span>
        <span style={{ fontSize: 10.5, color: t.muted }}>vs previous period · {n.toLocaleString()} responses</span>
      </div>

      <div style={{ display: "flex", height: 6, borderRadius: 999, overflow: "hidden", gap: 2, marginTop: 16 }}>
        {splits.map((s) => (
          <div key={s.key} style={{ width: `${(s.v / (n || 1)) * 100}%`, background: s.color, transition: "width .4s ease" }} />
        ))}
      </div>
      <div style={{ display: "grid", gap: 6, marginTop: 12 }}>
        {splits.map((s) => (
          <div key={s.key} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 11.5 }}>
            <span style={{ width: 7, height: 7, borderRadius: 2, background: s.color }} />
            <span style={{ color: t.ink2 }}>{s.key}</span>
            <span style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted }}>{s.sub}</span>
            <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{s.v}</span>
            <span style={{ width: 40, textAlign: "right", fontFamily: MONO, fontSize: 11, color: t.ink, fontVariantNumeric: "tabular-nums" }}>
              {((s.v / (n || 1)) * 100).toFixed(1)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
