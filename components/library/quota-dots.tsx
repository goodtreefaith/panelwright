"use client";

// Quota Dots — single file, no dependencies besides React 18+.
// Copy this file into your app as components/quota-dots.tsx and render <QuotaDots />.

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

const QUOTA = 120_000;
const DAY = 24;
const DAYS = 30;
const SALES = [
  4298, 4374, 4690, 4618, 5673, 4406, 2552, 4376, 4689, 4051, 4172, 5644, 3928,
  4942, 4988, 2879, 2950, 3346, 3831, 3754, 4587, 2744, 4646, 4562,
];

function money(n: number) {
  if (n >= 1000) {
    const k = n / 1000;
    const body = Math.abs(k - Math.round(k)) < 0.05 ? String(Math.round(k)) : k.toFixed(1);
    return `$${body}k`;
  }
  return `$${Math.round(n)}`;
}

export default function QuotaDots({
  theme = "dark",
  accent = { h: 40, s: 0.85, v: 0.99 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [hover, setHover] = useState<number | null>(null);
  const booked = SALES.reduce((a, b) => a + b, 0);
  const pct = booked / (QUOTA || 1);
  const pace = DAY / DAYS;
  const ahead = pct >= pace;
  const maxDay = Math.max(...SALES, 1);
  const shown = hover ?? DAY - 1;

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
            background: `radial-gradient(120% 70% at 50% 120%, ${t.accent}22, transparent 55%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
          <path d="M5 4h9l5 5v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z" opacity="0.95" />
          <path d="M14 4v5h5" fill="none" stroke={t.bg} strokeWidth="1.6" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>November quota</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
          DAY {DAY} OF {DAYS}
        </span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 8, marginTop: 12 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          {Math.round(pct * 100)}%
        </span>
        <span style={{ fontSize: 13, color: t.ink2 }}>of quota</span>
      </div>
      <div style={{ position: "relative", marginTop: 4, fontSize: 11.5, color: t.muted }}>
        {money(booked)} of {money(QUOTA)} · {ahead ? "ahead of pace" : "behind pace"}
        {hover !== null && (
          <span style={{ color: t.ink2 }}>
            {" "}
            · day {shown + 1} {shown < DAY ? money(SALES[shown]) : "not yet"}
          </span>
        )}
      </div>

      <div
        style={{
          position: "relative",
          display: "grid",
          gridTemplateColumns: "repeat(15, 1fr)",
          gap: 7,
          marginTop: 16,
          justifyItems: "center",
        }}
        onMouseLeave={() => setHover(null)}
      >
        {Array.from({ length: DAYS }, (_, i) => {
          const lived = i < DAY;
          const today = i === DAY - 1;
          const amount = lived ? SALES[i] : 0;
          const bright = lived ? 0.4 + 0.6 * (amount / maxDay) : 0.18;
          return (
            <button
              key={i}
              type="button"
              aria-label={lived ? `Day ${i + 1}, ${money(amount)}` : `Day ${i + 1}, ahead`}
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              style={{
                width: 12,
                height: 12,
                padding: 0,
                border: 0,
                borderRadius: 99,
                cursor: "pointer",
                background: lived ? t.accent : t.raised,
                opacity: lived ? bright : 1,
                boxShadow: today
                  ? `0 0 0 2px ${t.bg}, 0 0 0 3.5px ${t.accent}, ${t.accentGlow}`
                  : lived && amount > maxDay * 0.85
                    ? t.accentGlow
                    : "none",
              }}
            />
          );
        })}
      </div>

      <div style={{ position: "relative", marginTop: 16, height: 14 }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 4,
            height: 6,
            borderRadius: 3,
            background: t.raised,
            backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 6px)`,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 4,
            height: 6,
            width: `${Math.min(100, pct * 100)}%`,
            borderRadius: 3,
            background: t.accent,
            boxShadow: t.accentGlow,
          }}
        />
        <div
          aria-hidden
          style={{
            position: "absolute",
            left: `${Math.min(100, pct * 100)}%`,
            top: 1,
            width: 2,
            height: 12,
            marginLeft: -1,
            borderRadius: 1,
            background: t.ink,
          }}
        />
      </div>
      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", marginTop: 4, fontFamily: MONO, fontSize: 9, color: t.muted }}>
        <span>$0</span>
        <span>$120K</span>
      </div>
    </div>
  );
}
