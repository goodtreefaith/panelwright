"use client";

// Session Histogram — single file, no dependencies besides React 18+.
// Copy this file into your app as components/session-histogram.tsx and render <SessionHistogram />.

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

const BUCKETS: { label: string; mid: number; web: number; app: number }[] = [
  { label: "0–10s", mid: 5, web: 8420, app: 1210 },
  { label: "10–30s", mid: 20, web: 6180, app: 1640 },
  { label: "30–60s", mid: 45, web: 4860, app: 2310 },
  { label: "1–3m", mid: 120, web: 5920, app: 4880 },
  { label: "3–10m", mid: 390, web: 4310, app: 6140 },
  { label: "10–30m", mid: 1200, web: 2040, app: 3920 },
  { label: "30m+", mid: 2400, web: 610, app: 1480 },
];

export default function SessionHistogram({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [src, setSrc] = useState<"web" | "app">("web");
  const [hover, setHover] = useState<number | null>(null);

  const values = BUCKETS.map((b) => b[src]);
  const total = values.reduce((a, b) => a + b, 0);
  const max = Math.max(...values, 1);
  const mean = BUCKETS.reduce((a, b) => a + b[src] * b.mid, 0) / (total || 1);
  // median bucket
  let acc = 0;
  let medianIdx = 0;
  for (let i = 0; i < values.length; i++) {
    acc += values[i];
    if (acc >= total / 2) {
      medianIdx = i;
      break;
    }
  }
  const fmtDur = (s: number) => (s >= 60 ? `${Math.floor(s / 60)}m ${String(Math.round(s % 60)).padStart(2, "0")}s` : `${Math.round(s)}s`);

  const W = 320;
  const H = 120;
  const slot = W / BUCKETS.length;
  const bw = slot - 8;

  const focus = hover ?? medianIdx;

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
          <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>
            Session duration
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 7, marginTop: 4 }}>
            <span style={{ fontSize: 27, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
              {fmtDur(mean)}
            </span>
            <span style={{ fontSize: 11.5, color: t.muted }}>avg</span>
          </div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 2, background: t.panel, padding: 2, borderRadius: 7 }}>
          {(["web", "app"] as const).map((k) => (
            <button
              key={k}
              aria-label={`Show ${k} sessions`}
              onClick={() => setSrc(k)}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 8px",
                fontSize: 10,
                fontFamily: MONO,
                cursor: "pointer",
                background: src === k ? t.bg : "transparent",
                color: src === k ? t.ink : t.muted,
                boxShadow: src === k ? "0 1px 2px rgba(0,0,0,.08)" : "none",
              }}
            >
              {k}
            </button>
          ))}
        </div>
      </div>

      <svg width="100%" viewBox={`0 0 ${W} ${H + 18}`} style={{ display: "block", marginTop: 14 }}>
        {[0, 0.5, 1].map((f) => (
          <line key={f} x1={0} x2={W} y1={H - f * (H - 14)} y2={H - f * (H - 14)} stroke={t.line} strokeDasharray={f === 0 ? undefined : "2 4"} />
        ))}
        {BUCKETS.map((b, i) => {
          const v = b[src];
          const h = (v / max) * (H - 14);
          const x = i * slot + 4;
          const isMedian = i === medianIdx;
          return (
            <g key={b.label} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <rect x={i * slot} y={0} width={slot} height={H + 18} fill="transparent" />
              <rect
                x={x}
                y={H - h}
                width={bw}
                height={h}
                rx={3}
                fill={t.accent}
                opacity={focus === i ? 1 : isMedian ? 0.75 : 0.42}
                style={{ transition: "opacity .15s ease, height .3s ease" }}
              />
              <text x={x + bw / 2} y={H + 13} textAnchor="middle" fontSize={8.5} fontFamily={MONO} fill={focus === i ? t.ink : t.muted}>
                {b.label}
              </text>
            </g>
          );
        })}
      </svg>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          marginTop: 12,
          paddingTop: 11,
          borderTop: `1px solid ${t.line}`,
          fontSize: 10.5,
          color: t.muted,
        }}
      >
        <span>
          <b style={{ color: t.ink2, fontWeight: 550 }}>{BUCKETS[focus].label}</b>
          {hover === null ? " · median bucket" : ""}
        </span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: t.ink2 }}>
          {values[focus].toLocaleString()} · {((values[focus] / (total || 1)) * 100).toFixed(1)}%
        </span>
      </div>
    </div>
  );
}
