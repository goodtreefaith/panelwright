"use client";

// MRR Waterfall — single file, no dependencies besides React 18+.
// Copy this file into your app as components/mrr-waterfall.tsx and render <MrrWaterfall />.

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

const START = 212400;
const MOVES: { key: string; label: string; value: number }[] = [
  { key: "new", label: "New", value: 18600 },
  { key: "exp", label: "Expansion", value: 9400 },
  { key: "con", label: "Contraction", value: -3800 },
  { key: "chu", label: "Churn", value: -7200 },
];

type Bar = { key: string; label: string; from: number; to: number; kind: "total" | "up" | "down"; value: number };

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

export default function MrrWaterfall({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<string | null>(null);

  const bars: Bar[] = [{ key: "start", label: "Oct 1", from: 0, to: START, kind: "total", value: START }];
  let run = START;
  MOVES.forEach((m) => {
    const next = run + m.value;
    bars.push({ key: m.key, label: m.label, from: run, to: next, kind: m.value >= 0 ? "up" : "down", value: m.value });
    run = next;
  });
  const end = run;
  bars.push({ key: "end", label: "Nov 1", from: 0, to: end, kind: "total", value: end });

  const net = end - START;
  const growth = (net / (START || 1)) * 100;
  const quickRatio = (18600 + 9400) / ((3800 + 7200) || 1);

  const W = 324;
  const H = 150;
  const padTop = 10;
  const padBot = 20;
  const lo = 190000;
  const hi = Math.max(...bars.map((b) => Math.max(b.from, b.to))) * 1.01;
  const y = (v: number) => padTop + (1 - (v - lo) / ((hi - lo) || 1)) * (H - padTop - padBot);
  const slot = W / bars.length;
  const bw = slot - 14;

  const colorOf = (k: Bar["kind"]) => (k === "total" ? t.accent : k === "up" ? t.ok : t.bad);
  const fmt = (v: number) => `$${(Math.abs(v) / 1000).toFixed(1)}k`;
  const hovered = bars.find((b) => b.key === hover);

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
            MRR movement · Oct
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 4 }}>
            <span style={{ fontSize: 27, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
              ${(end / 1000).toFixed(1)}k
            </span>
            <span
              style={{
                fontSize: 11.5,
                fontWeight: 550,
                color: net >= 0 ? t.ok : t.bad,
                background: `${net >= 0 ? t.ok : t.bad}14`,
                padding: "1px 6px",
                borderRadius: 5,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              <Arrow deg={net >= 0 ? 0 : 180} /> {Math.abs(growth).toFixed(1)}%
            </span>
          </div>
        </div>
        <div style={{ marginLeft: "auto", textAlign: "right" }}>
          <div style={{ fontSize: 10.5, color: t.muted }}>Quick ratio</div>
          <div style={{ fontSize: 15, fontWeight: 600, fontVariantNumeric: "tabular-nums", marginTop: 3 }}>{quickRatio.toFixed(2)}×</div>
        </div>
      </div>

      <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ display: "block", marginTop: 12 }}>
        {[0.25, 0.5, 0.75].map((f) => (
          <line
            key={f}
            x1={0}
            x2={W}
            y1={padTop + f * (H - padTop - padBot)}
            y2={padTop + f * (H - padTop - padBot)}
            stroke={t.line}
            strokeDasharray="2 4"
          />
        ))}
        {bars.map((b, i) => {
          const x = i * slot + 7;
          const top = y(Math.max(b.from, b.to));
          const bottom = b.kind === "total" ? H - padBot : y(Math.min(b.from, b.to));
          const h = Math.max(bottom - top, 2);
          const next = bars[i + 1];
          const active = hover === b.key;
          return (
            <g key={b.key} onMouseEnter={() => setHover(b.key)} onMouseLeave={() => setHover(null)} style={{ cursor: "default" }}>
              <rect
                x={x}
                y={top}
                width={bw}
                height={h}
                rx={3}
                fill={colorOf(b.kind)}
                opacity={hover && !active ? 0.45 : b.kind === "total" ? 0.92 : 0.85}
                style={{ transition: "opacity .15s ease" }}
              />
              {next && (
                <line
                  x1={x + bw}
                  x2={x + slot}
                  y1={y(b.to)}
                  y2={y(b.to)}
                  stroke={t.muted}
                  strokeWidth={1}
                  strokeDasharray="2 2"
                />
              )}
              <text
                x={x + bw / 2}
                y={top - 4}
                textAnchor="middle"
                fontSize={9}
                fontFamily={MONO}
                fill={b.kind === "total" ? t.ink2 : colorOf(b.kind)}
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {b.kind === "total" ? fmt(b.value) : `${b.value >= 0 ? "+" : "−"}${fmt(b.value)}`}
              </text>
              <text x={x + bw / 2} y={H - 6} textAnchor="middle" fontSize={9} fill={active ? t.ink : t.muted}>
                {b.label}
              </text>
            </g>
          );
        })}
      </svg>

      <div
        style={{
          marginTop: 12,
          paddingTop: 11,
          borderTop: `1px solid ${t.line}`,
          display: "flex",
          alignItems: "center",
          gap: 10,
          fontSize: 10.5,
          color: t.muted,
          minHeight: 16,
        }}
      >
        {hovered ? (
          <>
            <span style={{ color: t.ink2 }}>{hovered.label}</span>
            <span style={{ marginLeft: "auto", fontFamily: MONO, color: colorOf(hovered.kind), fontVariantNumeric: "tabular-nums" }}>
              {hovered.kind === "total" ? "$" + hovered.value.toLocaleString() : `${hovered.value >= 0 ? "+" : "−"}$${Math.abs(hovered.value).toLocaleString()}`}
            </span>
          </>
        ) : (
          <>
            <Legend color={t.ok} label="Gain" />
            <Legend color={t.bad} label="Loss" />
            <Legend color={t.accent} label="Total" />
            <span style={{ marginLeft: "auto", fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: net >= 0 ? t.ok : t.bad }}>
              net {net >= 0 ? "+" : "−"}${Math.abs(net).toLocaleString()}
            </span>
          </>
        )}
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
      <span style={{ width: 7, height: 7, borderRadius: 2, background: color }} />
      {label}
    </span>
  );
}
