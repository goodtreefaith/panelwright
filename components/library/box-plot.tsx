"use client";

// Box Plot — single file, no dependencies besides React 18+.
// Copy this file into your app as components/box-plot.tsx and render <BoxPlot />.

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

type Box = { label: string; min: number; q1: number; med: number; q3: number; max: number; out: number[]; color: string };

// Response time in ms per endpoint
const BOXES: Box[] = [
  { label: "GET /users", min: 38, q1: 62, med: 81, q3: 104, max: 148, out: [196], color: "#0a6c86" },
  { label: "POST /orders", min: 90, q1: 140, med: 182, q3: 236, max: 318, out: [372, 401], color: "#3f9aa8" },
  { label: "GET /search", min: 55, q1: 98, med: 126, q3: 171, max: 244, out: [], color: "#c2611f" },
  { label: "POST /upload", min: 160, q1: 230, med: 296, q3: 358, max: 420, out: [468], color: "#9a6200" },
  { label: "GET /reports", min: 120, q1: 210, med: 274, q3: 352, max: 440, out: [], color: "#b8322a" },
];

export default function BoxPlot({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number | null>(null);

  const labelW = 84;
  const plotW = 340 - 32 - labelW - 4;
  const max = 500;
  const x = (v: number) => (v / max) * plotW;
  const rowH = 30;
  const b = hover === null ? null : BOXES[hover];

  return (
    <div
      style={{
        width: 340,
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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Latency by endpoint</div>
        <span style={{ marginLeft: "auto", fontSize: 9.5, color: t.muted, fontFamily: MONO }}>ms · last 24h</span>
      </div>

      <div style={{ position: "relative", marginTop: 14, paddingLeft: labelW }}>
        <svg width={plotW + 4} height={BOXES.length * rowH + 18} style={{ display: "block", overflow: "visible" }}>
          {[0, 100, 200, 300, 400, 500].map((v) => (
            <g key={v}>
              <line x1={x(v)} x2={x(v)} y1="0" y2={BOXES.length * rowH} stroke={t.line} strokeDasharray="2 3" />
              <text x={x(v)} y={BOXES.length * rowH + 13} textAnchor="middle" fontSize="9" fill={t.muted} fontFamily={MONO}>{v}</text>
            </g>
          ))}
          {BOXES.map((bx, i) => {
            const cy = i * rowH + rowH / 2;
            const on = hover === i;
            return (
              <g
                key={bx.label}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                opacity={hover === null || on ? 1 : 0.4}
                style={{ transition: "opacity 0.15s ease" }}
              >
                <rect x="0" y={i * rowH} width={plotW} height={rowH} fill="transparent" />
                <line x1={x(bx.min)} x2={x(bx.q1)} y1={cy} y2={cy} stroke={bx.color} strokeWidth="1.4" />
                <line x1={x(bx.q3)} x2={x(bx.max)} y1={cy} y2={cy} stroke={bx.color} strokeWidth="1.4" />
                <line x1={x(bx.min)} x2={x(bx.min)} y1={cy - 5} y2={cy + 5} stroke={bx.color} strokeWidth="1.4" />
                <line x1={x(bx.max)} x2={x(bx.max)} y1={cy - 5} y2={cy + 5} stroke={bx.color} strokeWidth="1.4" />
                <rect x={x(bx.q1)} y={cy - 8} width={Math.max(1, x(bx.q3) - x(bx.q1))} height="16" rx="3" fill={bx.color} fillOpacity="0.22" stroke={bx.color} strokeWidth="1.4" />
                <line x1={x(bx.med)} x2={x(bx.med)} y1={cy - 8} y2={cy + 8} stroke={bx.color} strokeWidth="2.6" />
                {bx.out.map((o) => (
                  <circle key={o} cx={x(o)} cy={cy} r="2.6" fill="none" stroke={bx.color} strokeWidth="1.3" />
                ))}
              </g>
            );
          })}
        </svg>
        <div style={{ position: "absolute", left: 0, top: 0, width: labelW }}>
          {BOXES.map((bx, i) => (
            <div
              key={bx.label}
              style={{ height: rowH, display: "flex", alignItems: "center", fontSize: 10.5, fontFamily: MONO, color: hover === i ? t.ink : t.ink2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", paddingRight: 6 }}
            >
              {bx.label}
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 12, paddingTop: 10, borderTop: `1px solid ${t.line}`, minHeight: 18, fontFamily: MONO, fontSize: 10.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
        {b === null ? (
          "Box = Q1–Q3 · bar = median · whiskers = min/max"
        ) : (
          <span>
            <span style={{ color: t.ink2 }}>{b.label}</span> · med {b.med} · IQR {b.q3 - b.q1} · range {b.min}–{b.max}
            {b.out.length > 0 ? ` · ${b.out.length} outlier${b.out.length > 1 ? "s" : ""}` : ""}
          </span>
        )}
      </div>
    </div>
  );
}
