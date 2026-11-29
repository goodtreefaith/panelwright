"use client";

// Pace Tracker — single file, no dependencies besides React 18+.
// Copy this file into your app as components/pace-tracker.tsx and render <PaceTracker />.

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

const BOOKED = 742_000;
const DAYS_LEFT = 38;
const PACE = 0.58;
const STEP = 50_000;

function money(n: number) {
  const sign = n < 0 ? "−" : "";
  const a = Math.abs(n);
  if (a >= 1_000_000) {
    const m = a / 1_000_000;
    return `${sign}$${m.toFixed(m >= 10 ? 1 : 2)}M`;
  }
  if (a >= 10_000) return `${sign}$${Math.round(a / 1000)}k`;
  return `${sign}$${Math.round(a).toLocaleString()}`;
}

export default function PaceTracker({
  theme = "dark",
  accent = { h: 145, s: 0.73, v: 0.85 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [target, setTarget] = useState(1_200_000);

  const reached = BOOKED / (target || 1);
  const ahead = (reached - PACE) / (PACE || 1);
  const onPace = ahead >= 0;
  const gap = Math.max(0, target - BOOKED);
  const daily = gap / (DAYS_LEFT || 1);
  const fill = Math.min(100, reached * 100);
  const tone = onPace ? t.ok : t.bad;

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
      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%), radial-gradient(80% 45% at 50% 130%, ${t.accent}24, transparent 62%)`,
          pointerEvents: "none",
        }}
      />

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v2M12 20v2M2 12h2M20 12h2" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Q4 bookings</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
          {DAYS_LEFT} DAYS LEFT
        </span>
      </div>

      <div style={{ position: "relative", marginTop: 14, fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
        {money(BOOKED)}
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
        <span style={{ fontSize: 11, color: t.muted }}>of</span>
        <button
          type="button"
          aria-label="Lower target"
          onClick={() => setTarget((v) => Math.max(800_000, v - STEP))}
          style={{
            width: 18,
            height: 18,
            borderRadius: 99,
            border: `1px solid ${t.lineStrong}`,
            background: t.raised,
            color: t.ink2,
            cursor: "pointer",
            font: "inherit",
            fontSize: 13,
            lineHeight: "16px",
            padding: 0,
          }}
        >
          −
        </button>
        <span style={{ fontFamily: MONO, fontSize: 12, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
          {money(target)}
        </span>
        <button
          type="button"
          aria-label="Raise target"
          onClick={() => setTarget((v) => Math.min(3_000_000, v + STEP))}
          style={{
            width: 18,
            height: 18,
            borderRadius: 99,
            border: `1px solid ${t.lineStrong}`,
            background: t.raised,
            color: t.ink2,
            cursor: "pointer",
            font: "inherit",
            fontSize: 13,
            lineHeight: "16px",
            padding: 0,
          }}
        >
          +
        </button>
        <span style={{ fontSize: 11, color: t.muted }}>target</span>
      </div>

      <div style={{ position: "relative", marginTop: 14, height: 16 }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 4,
            height: 8,
            borderRadius: 4,
            background: t.raised,
            backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 7px)`,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 4,
            height: 8,
            width: `${fill}%`,
            borderRadius: 4,
            background: t.accent,
            boxShadow: t.accentGlow,
          }}
        />
        <div
          aria-hidden
          style={{
            position: "absolute",
            left: `${PACE * 100}%`,
            top: 1,
            width: 2,
            height: 14,
            marginLeft: -1,
            borderRadius: 1,
            background: t.ink,
          }}
        />
      </div>

      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", marginTop: 6, fontFamily: MONO, fontSize: 9, letterSpacing: "0.08em", color: t.muted }}>
        <span>{Math.round(reached * 100)}% REACHED</span>
        <span>PACE {Math.round(PACE * 100)}%</span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 10, marginTop: 12 }}>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            padding: "4px 8px",
            borderRadius: 8,
            background: onPace ? `${t.ok}22` : `${t.bad}22`,
            color: tone,
            fontSize: 11,
            fontWeight: 600,
          }}
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
            {onPace ? <path d="M5 14l5-5 4 3 6-7" /> : <path d="M5 10l5 5 4-3 6 7" />}
          </svg>
          {gap <= 0 ? "Target reached" : onPace ? `Ahead of pace +${(ahead * 100).toFixed(1)}%` : `Behind pace −${Math.abs(ahead * 100).toFixed(1)}%`}
        </span>
        <span style={{ marginLeft: "auto", fontSize: 11.5, color: t.ink2 }}>
          {gap <= 0 ? "Nothing left this quarter" : `Needs ${money(daily)} a day`}
        </span>
      </div>
    </div>
  );
}
