"use client";

// Period Compare — single file, no dependencies besides React 18+.
// Copy this file into your app as components/period-compare.tsx and render <PeriodCompare />.

import { useState } from "react";

type Accent = { h: number; s: number; v: number };

function kit(theme: "light" | "dark", a: Accent) {
  const A = (l: number, s = a.s * 100) => `hsl(${a.h} ${s}% ${l}%)`;
  const dark = theme === "dark";
  return {
    dark,
    bg: dark ? "#181818" : "#ffffff",
    raised: dark ? "#202020" : "#f6f6f5",
    sunken: dark ? "#141414" : "#fafafa",
    ink: dark ? "#f5f5f4" : "#101010",
    ink2: dark ? "#a3a3a1" : "#4a4a48",
    muted: dark ? "#6f6f6d" : "#8a8a86",
    line: dark ? "rgba(255,255,255,0.075)" : "rgba(0,0,0,0.085)",
    lineStrong: dark ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.16)",
    accent: A(dark ? 66 : 46),
    accentSoft: A(dark ? 22 : 92),
    accentGlow: `0 0 20px ${A(62)}55`,
    ok: dark ? "#3ddc97" : "#12855a",
    warn: dark ? "#f0b354" : "#a86a10",
    bad: dark ? "#f2705f" : "#bf4132",
  };
}

const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

const DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

const METRICS = {
  Sessions: {
    unit: "",
    thisW: [4380, 4860, 5020, 4740, 5620, 3780, 2860],
    lastW: [3720, 4140, 4380, 4060, 4720, 3680, 3530],
  },
  Signups: {
    unit: "",
    thisW: [148, 164, 170, 160, 190, 128, 96],
    lastW: [126, 140, 148, 137, 160, 124, 119],
  },
  Revenue: {
    unit: "$",
    thisW: [18400, 20420, 21080, 19900, 23600, 15880, 12040],
    lastW: [15620, 17390, 18390, 17050, 19820, 15460, 14830],
  },
} as const;

type Metric = keyof typeof METRICS;

function sum(xs: readonly number[]) {
  return xs.reduce((a, b) => a + b, 0);
}

function fmt(n: number, unit: string) {
  if (unit === "$") {
    if (n >= 1000) return `$${Math.round(n).toLocaleString()}`;
    return `$${n}`;
  }
  return n.toLocaleString();
}

export default function PeriodCompare({
  theme = "dark",
  accent = { h: 256, s: 0.53, v: 0.93 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [metric, setMetric] = useState<Metric>("Sessions");
  const [hover, setHover] = useState<number | null>(null);
  const series = METRICS[metric];
  const now = sum(series.thisW);
  const prev = sum(series.lastW);
  const delta = (now - prev) / (prev || 1);
  const up = delta >= 0;
  const max = Math.max(...series.thisW, ...series.lastW, 1);
  const w = 328;
  const h = 108;

  const xy = (values: readonly number[]) =>
    values.map((v, i) => {
      const x = (i / (values.length - 1 || 1)) * w;
      const y = h - 8 - (v / max) * (h - 16);
      return [x, y] as const;
    });

  const thisPts = xy(series.thisW);
  const lastPts = xy(series.lastW);
  const line = (pts: readonly (readonly [number, number])[]) =>
    pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const area = `${line(thisPts)} L${w},${h} L0,${h} Z`;

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {t.dark && (
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M4 16l5-5 4 3 7-8" />
          <path d="M4 20h16" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Week over week</span>
        <div
          style={{
            marginLeft: "auto",
            display: "flex",
            gap: 1,
            padding: 2,
            borderRadius: 7,
            background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)",
            border: `1px solid ${t.line}`,
          }}
        >
          {(Object.keys(METRICS) as Metric[]).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={metric === m}
              onClick={() => setMetric(m)}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 7px",
                font: "inherit",
                fontSize: 9.5,
                cursor: "pointer",
                background: metric === m ? t.raised : "transparent",
                color: metric === m ? t.ink : t.muted,
                boxShadow: metric === m ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8, marginTop: 12 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          {fmt(now, series.unit)}
        </span>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 3,
            padding: "3px 7px",
            borderRadius: 8,
            background: up ? `${t.ok}22` : `${t.bad}22`,
            color: up ? t.ok : t.bad,
            fontFamily: MONO,
            fontSize: 11,
            fontWeight: 650,
          }}
        >
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden>
            {up ? <path d="M6 14l6-6 6 6" /> : <path d="M6 10l6 6 6-6" />}
          </svg>
          {up ? "+" : "−"}
          {Math.abs(delta * 100).toFixed(1)}%
        </span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 12, marginTop: 8, fontSize: 11, color: t.ink2 }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <span style={{ width: 14, height: 2, borderRadius: 1, background: t.accent }} />
          This week
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <span style={{ width: 14, height: 0, borderTop: `1.5px dashed ${t.ink2}` }} />
          Last week {fmt(prev, series.unit)}
        </span>
        {hover !== null && (
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.muted }}>
            {DAYS[hover]} {fmt(series.thisW[hover], series.unit)} · {fmt(series.lastW[hover], series.unit)}
          </span>
        )}
      </div>

      <svg
        width="100%"
        viewBox={`0 0 ${w} ${h}`}
        style={{ display: "block", marginTop: 8, position: "relative" }}
        onMouseLeave={() => setHover(null)}
        role="img"
        aria-label={`${metric} this week against last week`}
      >
        <defs>
          <linearGradient id="period-compare-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={t.accent} stopOpacity="0.45" />
            <stop offset="100%" stopColor={t.accent} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill="url(#period-compare-fill)" />
        <path d={line(lastPts)} fill="none" stroke={t.ink2} strokeWidth="1.4" strokeDasharray="3 3" opacity="0.85" />
        <path d={line(thisPts)} fill="none" stroke={t.accent} strokeWidth="2" />
        {thisPts.map((p, i) => (
          <rect
            key={DAYS[i]}
            x={i === 0 ? 0 : (thisPts[i - 1][0] + p[0]) / 2}
            y={0}
            width={w / 7}
            height={h}
            fill="transparent"
            onMouseEnter={() => setHover(i)}
          />
        ))}
        {hover !== null && (
          <line x1={thisPts[hover][0]} x2={thisPts[hover][0]} y1={6} y2={h} stroke={t.lineStrong} strokeWidth="1" />
        )}
      </svg>

      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 9, letterSpacing: "0.08em", color: t.muted }}>
        {DAYS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
    </div>
  );
}
