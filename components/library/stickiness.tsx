"use client";

// Stickiness — single file, no dependencies besides React 18+.
// Copy this file into your app as components/stickiness.tsx and render <Stickiness />.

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

const MAU = 24800;
const WAU = 14880;

const RAW = Array.from({ length: 30 }, (_, i) => {
  const daysAgo = 29 - i;
  const weekend = daysAgo % 7 === 0 || daysAgo % 7 === 1;
  const wave = 1 + 0.07 * Math.sin(i / 2.4);
  return (weekend ? 0.62 : 1) * wave;
});
const RAW_AVG = RAW.reduce((a, b) => a + b, 0) / RAW.length;
const BARS = RAW.map((v) => Math.round((v / (RAW_AVG || 1)) * 5855));

export default function Stickiness({
  theme = "dark",
  accent = { h: 344, s: 0.71, v: 0.96 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [mode, setMode] = useState<"DAU/MAU" | "WAU/MAU">("DAU/MAU");
  const dau = Math.round(BARS.reduce((a, b) => a + b, 0) / BARS.length);
  const active = mode === "DAU/MAU" ? dau : WAU;
  const ratio = active / MAU;
  const good = mode === "DAU/MAU" ? ratio >= 0.2 : ratio >= 0.5;
  const days = mode === "DAU/MAU" ? Math.round(ratio * 30) : Math.round(ratio * 7);
  const max = Math.max(...BARS, 1);
  const ticks = 46;
  const lit = Math.round(ratio * ticks);
  const mark = Math.round((mode === "DAU/MAU" ? 0.2 : 0.5) * ticks);
  const size = 118;
  const cx = size / 2;
  const cy = size / 2;
  const r = 46;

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
            background: `radial-gradient(80% 50% at 30% 40%, ${t.accent}18, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
          <path d="M12 3s5 5.2 5 9.2A5 5 0 0 1 7 12.2C7 8.2 12 3 12 3z" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Stickiness</span>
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
          {(["DAU/MAU", "WAU/MAU"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 7px",
                font: "inherit",
                fontSize: 9.5,
                cursor: "pointer",
                background: mode === m ? t.raised : "transparent",
                color: mode === m ? t.ink : t.muted,
                boxShadow: mode === m ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "128px 1fr", gap: 8, alignItems: "center", marginTop: 8 }}>
        <svg width={size} height={size} role="img" aria-label={`${Math.round(ratio * 100)} percent`}>
          {Array.from({ length: ticks }, (_, i) => {
            const ang = -Math.PI / 2 + (i / ticks) * Math.PI * 2;
            const inner = i === mark ? r - 10 : r - 7;
            const outer = r + 1;
            const on = i < lit;
            return (
              <line
                key={i}
                x1={cx + Math.cos(ang) * inner}
                y1={cy + Math.sin(ang) * inner}
                x2={cx + Math.cos(ang) * outer}
                y2={cy + Math.sin(ang) * outer}
                stroke={on ? t.accent : t.lineStrong}
                strokeWidth={i === mark ? 2 : 1.4}
                strokeLinecap="round"
              />
            );
          })}
          <text x={cx} y={cy + 2} textAnchor="middle" fontSize="26" fontWeight="600" fill={t.ink} fontFamily={SANS} letterSpacing="-0.03em">
            {Math.round(ratio * 100)}%
          </text>
          <text x={cx} y={cy + 18} textAnchor="middle" fontSize="8" fontFamily={MONO} letterSpacing="0.14em" fill={good ? t.accent : t.warn}>
            {good ? "GOOD" : "FAIR"}
          </text>
        </svg>
        <div>
          <div style={{ fontSize: 18, fontWeight: 640, fontVariantNumeric: "tabular-nums" }}>{active.toLocaleString()}</div>
          <div style={{ fontSize: 11.5, color: t.muted }}>{mode === "DAU/MAU" ? "average DAU" : "average WAU"}</div>
          <div style={{ marginTop: 8, fontSize: 18, fontWeight: 640, fontVariantNumeric: "tabular-nums" }}>{MAU.toLocaleString()}</div>
          <div style={{ fontSize: 11.5, color: t.muted }}>monthly users</div>
          <div style={{ marginTop: 8, fontSize: 12, color: t.ink2, lineHeight: 1.35 }}>
            Comes back about <b style={{ color: t.ink }}>{days} days</b> a {mode === "DAU/MAU" ? "month" : "week"}
          </div>
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "flex-end", gap: 3, height: 64, marginTop: 8 }}>
        {BARS.map((v, i) => {
          const daysAgo = 29 - i;
          const weekend = daysAgo % 7 === 0 || daysAgo % 7 === 1;
          return (
            <div
              key={i}
              style={{
                flex: 1,
                height: `${(v / max) * 100}%`,
                borderRadius: 2,
                background: t.accent,
                opacity: weekend ? 0.45 : 0.9,
                boxShadow: i === BARS.length - 1 ? t.accentGlow : "none",
              }}
            />
          );
        })}
      </div>
      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", marginTop: 6, fontFamily: MONO, fontSize: 8, letterSpacing: "0.08em", color: t.muted }}>
        <span>30 DAYS AGO</span>
        <span>WEEKENDS SET APART</span>
        <span>TODAY</span>
      </div>
    </div>
  );
}
