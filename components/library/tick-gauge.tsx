"use client";

// Tick Gauge — single file, no dependencies besides React 18+.
// Copy this file into your app as components/tick-gauge.tsx and render <TickGauge />.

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

type Metric = { label: string; unit: string; min: number; max: number; value: number; warnAt: number; badAt: number };

const METRICS: Metric[] = [
  { label: "CPU load", unit: "%", min: 0, max: 100, value: 64, warnAt: 70, badAt: 90 },
  { label: "Latency p95", unit: "ms", min: 0, max: 400, value: 212, warnAt: 250, badAt: 340 },
  { label: "Error rate", unit: "‰", min: 0, max: 20, value: 3.4, warnAt: 8, badAt: 14 },
];

export default function TickGauge({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [idx, setIdx] = useState(0);
  const [values, setValues] = useState<number[]>(() => METRICS.map((m) => m.value));
  const m = METRICS[idx];
  const v = values[idx];

  const w = 288;
  const pad = 10;
  const span = m.max - m.min || 1;
  const px = (n: number) => pad + ((n - m.min) / span) * (w - pad * 2);
  const major = 10;
  const minorPer = 4;
  const total = major * minorPer;
  const state = v >= m.badAt ? "bad" : v >= m.warnAt ? "warn" : "ok";
  const color = state === "bad" ? t.bad : state === "warn" ? t.warn : t.ok;
  const step = span / 200;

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
      <div style={{ display: "flex", gap: 4, background: t.panel, padding: 3, borderRadius: 8 }}>
        {METRICS.map((x, i) => (
          <button
            key={x.label}
            aria-label={`Show ${x.label}`}
            onClick={() => setIdx(i)}
            style={{
              flex: 1,
              border: "none",
              borderRadius: 6,
              padding: "5px 0",
              fontSize: 10.5,
              cursor: "pointer",
              fontFamily: "inherit",
              background: idx === i ? t.bg : "transparent",
              color: idx === i ? t.ink : t.muted,
              boxShadow: idx === i ? `0 0 0 1px ${t.line}` : "none",
            }}
          >
            {x.label}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginTop: 16 }}>
        <span style={{ fontSize: 36, fontWeight: 600, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums", color }}>
          {Number.isInteger(v) ? v : v.toFixed(1)}
        </span>
        <span style={{ fontSize: 14, color: t.muted }}>{m.unit}</span>
        <span style={{ marginLeft: "auto", fontSize: 10.5, fontFamily: MONO, color }}>
          {state === "bad" ? "critical" : state === "warn" ? "elevated" : "nominal"}
        </span>
      </div>

      <div style={{ position: "relative", height: 70, marginTop: 6 }}>
        <svg width={w} height={70} style={{ display: "block" }}>
          {/* zone band */}
          <rect x={px(m.min)} y="30" width={px(m.warnAt) - px(m.min)} height="4" rx="2" fill={t.ok} opacity="0.55" />
          <rect x={px(m.warnAt)} y="30" width={px(m.badAt) - px(m.warnAt)} height="4" fill={t.warn} opacity="0.55" />
          <rect x={px(m.badAt)} y="30" width={px(m.max) - px(m.badAt)} height="4" rx="2" fill={t.bad} opacity="0.55" />
          {Array.from({ length: total + 1 }, (_, i) => {
            const isMajor = i % minorPer === 0;
            const xx = pad + (i / total) * (w - pad * 2);
            return <line key={i} x1={xx} x2={xx} y1={isMajor ? 40 : 40} y2={isMajor ? 56 : 48} stroke={isMajor ? t.muted : t.line} strokeWidth={isMajor ? 1.3 : 1} />;
          })}
          {Array.from({ length: major + 1 }, (_, i) => {
            const val = m.min + (i / major) * span;
            if (i % 2 !== 0) return null;
            return (
              <text key={i} x={pad + (i / major) * (w - pad * 2)} y="68" textAnchor="middle" fontSize="9" fill={t.muted} fontFamily={MONO}>
                {Number.isInteger(val) ? val : val.toFixed(0)}
              </text>
            );
          })}
          {/* pointer */}
          <g style={{ transform: `translateX(${px(v)}px)`, transition: "transform 0.15s ease" }}>
            <path d="M -6 2 L 6 2 L 0 14 Z" fill={color} />
            <line x1="0" x2="0" y1="14" y2="36" stroke={color} strokeWidth="1.6" />
          </g>
        </svg>
      </div>

      <input
        type="range"
        min={m.min}
        max={m.max}
        step={step}
        value={v}
        onChange={(e) => {
          const n = Number(e.target.value);
          setValues((p) => p.map((x, i) => (i === idx ? n : x)));
        }}
        aria-label={`${m.label} value`}
        style={{ width: "100%", marginTop: 4, accentColor: t.accent }}
      />

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 10, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
        <span>warn ≥ {m.warnAt}{m.unit}</span>
        <span>crit ≥ {m.badAt}{m.unit}</span>
      </div>
    </div>
  );
}
