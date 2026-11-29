"use client";

// Price Spark — single file, no dependencies besides React 18+.
// Copy this file into your app as components/price-spark.tsx and render <PriceSpark />.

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

const SERIES: number[] = [
  212.4, 213.9, 211.2, 214.8, 216.3, 215.1, 217.9, 219.4, 218.2, 221.7,
  220.1, 223.5, 222.8, 225.9, 224.3, 227.1, 226.0, 228.8, 227.4, 229.9,
  228.1, 230.6, 229.2, 231.9, 230.4, 232.8, 231.1, 233.4, 232.0, 231.48,
];

const RANGES: { label: string; n: number }[] = [
  { label: "1W", n: 7 },
  { label: "2W", n: 14 },
  { label: "1M", n: 30 },
];

export default function PriceSpark({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [range, setRange] = useState(2);
  const [hover, setHover] = useState<number | null>(null);

  const data = SERIES.slice(SERIES.length - RANGES[range].n);
  const w = 290;
  const h = 76;
  const lo = Math.min(...data);
  const hi = Math.max(...data);
  const span = hi - lo || 1;
  const x = (i: number) => (i / (data.length - 1 || 1)) * w;
  const y = (v: number) => h - 6 - ((v - lo) / span) * (h - 14);
  const line = data.map((v, i) => `${i === 0 ? "M" : "L"} ${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  const area = `${line} L ${w} ${h} L 0 ${h} Z`;

  const first = data[0];
  const shown = hover === null ? data[data.length - 1] : data[hover];
  const delta = shown - first;
  const pct = (delta / (first || 1)) * 100;
  const up = delta >= 0;
  const color = up ? t.ok : t.bad;

  const yrLo = 164.08;
  const yrHi = 237.49;
  const yrPos = ((shown - yrLo) / (yrHi - yrLo || 1)) * 100;

  return (
    <div
      style={{
        width: 320,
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
            AAPL · NASDAQ
          </div>
          <div style={{ fontSize: 12, color: t.ink2, marginTop: 2 }}>Apple Inc.</div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 2, background: t.panel, borderRadius: 7, padding: 2 }}>
          {RANGES.map((r, i) => (
            <button
              key={r.label}
              aria-label={`Show ${r.label} range`}
              onClick={() => setRange(i)}
              style={{
                border: "none",
                cursor: "pointer",
                padding: "3px 8px",
                borderRadius: 5,
                fontSize: 10,
                fontFamily: MONO,
                background: range === i ? t.bg : "transparent",
                color: range === i ? t.ink : t.muted,
                boxShadow: range === i ? `0 0 0 1px ${t.line}` : "none",
              }}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 10 }}>
        <span style={{ fontSize: 30, fontWeight: 600, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums" }}>
          ${shown.toFixed(2)}
        </span>
        <span style={{ fontSize: 12, color, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
          {up ? "▲" : "▼"} {Math.abs(delta).toFixed(2)} ({up ? "+" : "−"}
          {Math.abs(pct).toFixed(2)}%)
        </span>
      </div>

      <svg
        width={w}
        height={h}
        style={{ display: "block", marginTop: 8, cursor: "crosshair" }}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const f = (e.clientX - r.left) / (r.width || 1);
          setHover(Math.max(0, Math.min(data.length - 1, Math.round(f * (data.length - 1)))));
        }}
        onMouseLeave={() => setHover(null)}
      >
        <defs>
          <linearGradient id="ps-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.22" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <line x1="0" y1={y(first)} x2={w} y2={y(first)} stroke={t.line} strokeDasharray="2 3" />
        <path d={area} fill="url(#ps-fill)" />
        <path d={line} fill="none" stroke={color} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
        {hover !== null && (
          <g>
            <line x1={x(hover)} y1="0" x2={x(hover)} y2={h} stroke={t.muted} strokeWidth="0.8" />
            <circle cx={x(hover)} cy={y(data[hover])} r="3.6" fill={t.bg} stroke={color} strokeWidth="2" />
          </g>
        )}
        {hover === null && <circle cx={x(data.length - 1)} cy={y(data[data.length - 1])} r="3.2" fill={color} />}
      </svg>

      <div style={{ marginTop: 14, paddingTop: 12, borderTop: `1px solid ${t.line}` }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, fontFamily: MONO, color: t.muted, letterSpacing: "0.12em", textTransform: "uppercase" }}>
          <span>52-week range</span>
          <span style={{ fontVariantNumeric: "tabular-nums", letterSpacing: 0, textTransform: "none" }}>
            {Math.round(yrPos)}% of range
          </span>
        </div>
        <div style={{ position: "relative", height: 6, borderRadius: 999, background: t.panel, marginTop: 8 }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 999, background: `linear-gradient(90deg, ${t.bad}, ${t.warn}, ${t.ok})`, opacity: 0.35 }} />
          <div
            style={{
              position: "absolute",
              left: `calc(${Math.max(0, Math.min(100, yrPos))}% - 5px)`,
              top: -2,
              width: 10,
              height: 10,
              borderRadius: 999,
              background: t.bg,
              border: `2px solid ${t.ink}`,
              transition: "left 0.15s ease",
            }}
          />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontFamily: MONO, fontSize: 10.5, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>
          <span>L ${yrLo.toFixed(2)}</span>
          <span>H ${yrHi.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}
