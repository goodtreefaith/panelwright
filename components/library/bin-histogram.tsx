"use client";

// Bin Histogram — single file, no dependencies besides React 18+.
// Copy this file into your app as components/bin-histogram.tsx and render <BinHistogram />.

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

// Order value ($) histogram — 10 bins of $20
const BINS: number[] = [38, 96, 184, 262, 231, 168, 112, 64, 31, 14];
const BIN_W = 20;

export default function BinHistogram({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number | null>(null);

  const w = 290;
  const h = 130;
  const n = BINS.length;
  const total = BINS.reduce((a, v) => a + v, 0) || 1;
  const max = Math.max(...BINS, 1);
  const mean = BINS.reduce((a, v, i) => a + v * (i * BIN_W + BIN_W / 2), 0) / total;
  const meanX = (mean / (n * BIN_W)) * w;
  const bw = w / n;
  // cumulative share up to hovered bin
  const cum = hover === null ? 100 : (BINS.slice(0, hover + 1).reduce((a, v) => a + v, 0) / total) * 100;
  const modeIdx = BINS.indexOf(max);

  return (
    <div
      style={{
        width: 330,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-end" }}>
        <div>
          <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>
            Order value
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginTop: 2 }}>
            <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums" }}>
              {hover === null ? `$${mean.toFixed(0)}` : BINS[hover].toLocaleString("en-US")}
            </span>
            <span style={{ fontSize: 12, color: t.muted }}>{hover === null ? "mean" : "orders"}</span>
          </div>
        </div>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10.5, color: t.muted, fontVariantNumeric: "tabular-nums", textAlign: "right" }}>
          {hover === null ? `n = ${total.toLocaleString("en-US")}` : `$${hover * BIN_W}–${(hover + 1) * BIN_W}`}
          <br />
          <span style={{ color: t.ink2 }}>{cum.toFixed(0)}% cum.</span>
        </span>
      </div>

      <svg width={w} height={h + 18} style={{ display: "block", marginTop: 26, overflow: "visible" }} onMouseLeave={() => setHover(null)}>
        {[0.25, 0.5, 0.75, 1].map((g) => (
          <line key={g} x1="0" x2={w} y1={h - g * h} y2={h - g * h} stroke={t.line} strokeDasharray="2 3" />
        ))}
        {BINS.map((v, i) => {
          const bh = (v / max) * (h - 8);
          const on = hover === i;
          return (
            <g key={i} onMouseEnter={() => setHover(i)} style={{ cursor: "default" }}>
              <rect x={i * bw} y="0" width={bw} height={h} fill="transparent" />
              <rect
                x={i * bw + 1.5}
                y={h - bh}
                width={bw - 3}
                height={bh}
                rx="2.5"
                fill={t.accent}
                opacity={hover === null ? (i === modeIdx ? 1 : 0.6) : on ? 1 : 0.28}
                style={{ transition: "opacity 0.15s ease" }}
              />
              <text x={i * bw + bw / 2} y={h + 13} textAnchor="middle" fontSize="8.5" fill={on ? t.ink : t.muted} fontFamily={MONO}>
                {i * BIN_W}
              </text>
            </g>
          );
        })}
        <line x1={meanX} x2={meanX} y1="-4" y2={h} stroke={t.warn} strokeWidth="1.6" strokeDasharray="4 3" />
        <g transform={`translate(${meanX}, -4)`}>
          <rect x="-26" y="-14" width="52" height="14" rx="3" fill={t.warn} />
          <text x="0" y="-4" textAnchor="middle" fontSize="9" fill="#fff" fontFamily={MONO}>
            μ ${mean.toFixed(0)}
          </text>
        </g>
      </svg>

      <div style={{ marginTop: 16, paddingTop: 10, borderTop: `1px solid ${t.line}`, display: "flex", fontSize: 10.5, color: t.muted }}>
        <span>Mode <span style={{ fontFamily: MONO, color: t.ink2 }}>${modeIdx * BIN_W}–{(modeIdx + 1) * BIN_W}</span></span>
        <span style={{ marginLeft: "auto" }}>Bin width <span style={{ fontFamily: MONO, color: t.ink2 }}>${BIN_W}</span></span>
      </div>
    </div>
  );
}
