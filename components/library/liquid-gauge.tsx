"use client";

// Liquid Gauge — single file, no dependencies besides React 18+.
// Copy this file into your app as components/liquid-gauge.tsx and render <LiquidGauge />.

import { useState } from "react";

type Accent = { h: number; s: number; v: number };

function kit(theme: "light" | "dark", a: Accent) {
  const A = (l: number, s = a.s * 100) => `hsl(${a.h} ${s}% ${l}%)`;
  const dark = theme === "dark";
  return {
    dark,
    A,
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

const GOAL = 2000;
const STEP = 250;

function wavePath(w: number, amp: number, y: number, phase: number) {
  let d = `M0 ${y}`;
  for (let x = 0; x <= w * 2; x += 4) {
    d += ` L${x} ${y + Math.sin((x / w) * Math.PI * 2 + phase) * amp}`;
  }
  return `${d} L${w * 2} 400 L0 400Z`;
}

export default function LiquidGauge({
  theme = "dark",
  accent = { h: 193, s: 0.77, v: 0.95 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [ml, setMl] = useState(1250);

  const pct = Math.min(100, Math.round((ml / (GOAL || 1)) * 100));
  const size = 168;
  const cx = size / 2 + 14;
  const R = 74;
  const outer = cx * 2;
  const waterY = cx + R - (2 * R * Math.min(ml, GOAL)) / (GOAL || 1);
  const ticks = 60;

  return (
    <div
      style={{
        width: 352,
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
      <style>{`
        @keyframes lg-drift { from { transform: translateX(0); } to { transform: translateX(-${size}px); } }
        @keyframes lg-drift2 { from { transform: translateX(-${size}px); } to { transform: translateX(0); } }
      `}</style>
      {t.dark && (
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(120% 60% at 50% 125%, ${t.accent}26, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} stroke={t.accent} strokeWidth="2" strokeLinejoin="round" aria-hidden>
          <path d="M12 3c3.500 4.500 6 7.500 6 11a6 6 0 01-12 0c0-3.500 2.500-6.500 6-11z" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Water intake</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
          {pct}% OF GOAL
        </span>
      </div>

      <div style={{ position: "relative", display: "grid", placeItems: "center", marginTop: 8 }}>
        <svg width={outer} height={outer} style={{ display: "block" }} role="img" aria-label={`${ml} of ${GOAL} ml`}>
          <defs>
            <clipPath id="lg-clip">
              <circle cx={cx} cy={cx} r={R} />
            </clipPath>
            <linearGradient id="lg-water" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={t.A(t.dark ? 62 : 48)} />
              <stop offset="1" stopColor={t.A(t.dark ? 50 : 40)} />
            </linearGradient>
          </defs>

          {Array.from({ length: ticks }).map((_, i) => {
            const a = (i / ticks) * Math.PI * 2 - Math.PI / 2;
            const lit = i / ticks <= Math.min(ml, GOAL) / (GOAL || 1);
            const major = i % 5 === 0;
            const r1 = R + 8;
            const r2 = R + (major ? 15 : 12);
            return (
              <line
                key={i}
                x1={cx + Math.cos(a) * r1}
                y1={cx + Math.sin(a) * r1}
                x2={cx + Math.cos(a) * r2}
                y2={cx + Math.sin(a) * r2}
                stroke={lit ? t.accent : t.lineStrong}
                strokeWidth={major ? 1.6 : 1.1}
                strokeLinecap="round"
                opacity={lit ? 0.9 : 1}
              />
            );
          })}

          <circle cx={cx} cy={cx} r={R + 1} fill={t.dark ? "#2a2a2a" : "#ececeb"} />
          <circle cx={cx} cy={cx} r={R} fill={t.dark ? "#262626" : "#f3f3f2"} />

          <g clipPath="url(#lg-clip)">
            <g style={{ transition: "transform .5s ease", transform: `translateY(0)` }}>
              <g style={{ animation: "lg-drift 5s linear infinite" }}>
                <path d={wavePath(size, 3, waterY, 0)} fill="url(#lg-water)" opacity="0.55" />
              </g>
              <g style={{ animation: "lg-drift2 7s linear infinite" }}>
                <path d={wavePath(size, 2.600, waterY + 1, 1.800)} fill="url(#lg-water)" />
              </g>
            </g>
            <text x={cx} y={cx + 4} textAnchor="middle" fontSize="34" fontWeight="600" letterSpacing="-1" fill={t.dark ? "#06222b" : t.ink}>
              {ml.toLocaleString()}
            </text>
            <text x={cx} y={cx + 22} textAnchor="middle" fontSize="9" fill={t.dark ? "#06222bcc" : t.ink2}>
              of {GOAL.toLocaleString()} ml
            </text>
          </g>
          <circle cx={cx} cy={cx} r={R} fill="none" stroke={t.line} />
        </svg>
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 8, position: "relative" }}>
        <button
          onClick={() => setMl((v) => Math.max(0, v - STEP))}
          aria-label="Remove 250 ml"
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            border: `1px solid ${t.line}`,
            background: t.raised,
            color: t.ink2,
            cursor: "pointer",
            fontSize: 16,
            lineHeight: 1,
          }}
        >
          &minus;
        </button>
        <button
          onClick={() => setMl((v) => Math.min(GOAL + STEP * 2, v + STEP))}
          style={{
            flex: 1,
            height: 36,
            borderRadius: 10,
            border: 0,
            background: t.accent,
            color: t.dark ? "#06222b" : "#ffffff",
            fontFamily: SANS,
            fontSize: 11,
            fontWeight: 600,
            cursor: "pointer",
            boxShadow: t.accentGlow,
          }}
        >
          + {STEP} ml
        </button>
      </div>
    </div>
  );
}
