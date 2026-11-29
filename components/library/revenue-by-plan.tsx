"use client";

// Revenue by Plan — single file, no dependencies besides React 18+.
// Copy this file into your app as components/revenue-by-plan.tsx and render <RevenueByPlan />.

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

const MONTHS = ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];
// $k per month, bottom → top of stack
const PLANS: { name: string; color: string; values: number[] }[] = [
  { name: "Starter", color: "#6f7c82", values: [18, 19, 19, 20, 20, 21] },
  { name: "Growth", color: "#7c8f2a", values: [42, 45, 48, 52, 56, 61] },
  { name: "Team", color: "#0a6c86", values: [71, 76, 82, 88, 94, 99] },
  { name: "Scale", color: "#c2611f", values: [38, 40, 41, 44, 47, 52] },
];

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

export default function RevenueByPlan({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number | null>(null);
  const [solo, setSolo] = useState<string | null>(null);

  const totals = MONTHS.map((_, i) => PLANS.reduce((a, p) => a + p.values[i], 0));
  const max = Math.max(...totals, 1);
  const focus = hover ?? MONTHS.length - 1;
  const growth = ((totals[totals.length - 1] - totals[0]) / (totals[0] || 1)) * 100;

  const W = 316;
  const H = 128;
  const slot = W / MONTHS.length;
  const bw = slot - 14;

  return (
    <div
      style={{
        width: 352,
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
            Revenue by plan · {MONTHS[focus]}
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 4 }}>
            <span style={{ fontSize: 27, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
              ${totals[focus]}k
            </span>
            <span
              style={{
                fontSize: 11.5,
                fontWeight: 550,
                color: t.ok,
                background: `${t.ok}14`,
                padding: "1px 6px",
                borderRadius: 5,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              <Arrow /> {growth.toFixed(0)}% / 6mo
            </span>
          </div>
        </div>
      </div>

      <svg width="100%" viewBox={`0 0 ${W} ${H + 16}`} style={{ display: "block", marginTop: 12 }}>
        {[0, 0.5, 1].map((f) => (
          <line key={f} x1={0} x2={W} y1={H - f * (H - 10)} y2={H - f * (H - 10)} stroke={t.line} strokeDasharray={f === 0 ? undefined : "2 4"} />
        ))}
        {MONTHS.map((m, i) => {
          let acc = 0;
          const x = i * slot + 7;
          return (
            <g key={m} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <rect x={i * slot} y={0} width={slot} height={H + 16} fill="transparent" />
              {PLANS.map((p) => {
                const v = p.values[i];
                const h = (v / max) * (H - 10);
                const y = H - ((acc + v) / max) * (H - 10);
                acc += v;
                return (
                  <rect
                    key={p.name}
                    x={x}
                    y={y}
                    width={bw}
                    height={Math.max(h - 1, 0)}
                    rx={1.5}
                    fill={p.color}
                    opacity={(solo && solo !== p.name ? 0.18 : 1) * (hover !== null && hover !== i ? 0.55 : 0.92)}
                    style={{ transition: "opacity .15s ease" }}
                  />
                );
              })}
              <text x={x + bw / 2} y={H + 12} textAnchor="middle" fontSize={9} fontFamily={MONO} fill={focus === i ? t.ink : t.muted}>
                {m}
              </text>
            </g>
          );
        })}
      </svg>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px 10px", marginTop: 12, paddingTop: 11, borderTop: `1px solid ${t.line}` }}>
        {[...PLANS].reverse().map((p) => {
          const v = p.values[focus];
          const on = solo === null || solo === p.name;
          return (
            <button
              key={p.name}
              aria-label={`Isolate ${p.name} plan`}
              aria-pressed={solo === p.name}
              onClick={() => setSolo(solo === p.name ? null : p.name)}
              style={{
                all: "unset",
                boxSizing: "border-box",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: 11,
                padding: "3px 4px",
                borderRadius: 5,
                opacity: on ? 1 : 0.45,
                background: solo === p.name ? t.panel : "transparent",
              }}
            >
              <span style={{ width: 7, height: 7, borderRadius: 2, background: p.color }} />
              <span style={{ color: t.ink2 }}>{p.name}</span>
              <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
                ${v}k · {((v / (totals[focus] || 1)) * 100).toFixed(0)}%
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
