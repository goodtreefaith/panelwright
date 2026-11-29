"use client";

// Waffle Chart — single file, no dependencies besides React 18+.
// Copy this file into your app as components/waffle-chart.tsx and render <WaffleChart />.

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

const CATS = [
  { name: "Design tools", mins: 84, pct: 27, light: 66 },
  { name: "Messaging", mins: 140, pct: 46, light: 50 },
  { name: "Browser", mins: 22, pct: 7, light: 38 },
  { name: "Other", mins: 60, pct: 20, light: 28 },
];

function clock(mins: number) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  return `${h}h ${String(m).padStart(2, "0")}m`;
}

const DOTS = CATS.flatMap((c) => Array.from({ length: c.pct }, () => c));
const TOTAL = CATS.reduce((s, c) => s + c.mins, 0);

export default function WaffleChart({
  theme = "dark",
  accent = { h: 220, s: 0.69, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100) => `hsl(${accent.h} ${s}% ${l}%)`;
  const [hot, setHot] = useState<string | null>(null);
  const hours = Math.floor(TOTAL / 60);
  const mins = TOTAL % 60;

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <circle cx="12" cy="13" r="7" />
          <path d="M12 10v3l2 1.5M9 3h6" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Screen time today</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.08em", color: t.muted }}>1 DOT = 1%</span>
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", alignItems: "baseline", gap: 8 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          {hours}h {String(mins).padStart(2, "0")}m
        </span>
        <span style={{ fontSize: 13, color: t.ink2 }}>in total</span>
      </div>

      <div
        style={{ position: "relative", display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 6, marginTop: 14 }}
        onMouseLeave={() => setHot(null)}
        role="img"
        aria-label="Waffle of screen time, one dot per percent"
      >
        {DOTS.map((dot, i) => {
          const dim = hot !== null && hot !== dot.name;
          const hero = dot.name === "Design tools";
          return (
            <div
              key={`${dot.name}-${i}`}
              onMouseEnter={() => setHot(dot.name)}
              style={{
                aspectRatio: "1",
                borderRadius: 99,
                background: hero ? t.accent : A(t.dark ? dot.light : 42),
                opacity: dim ? 0.18 : 1,
                boxShadow: hero && !dim ? `0 0 8px ${t.accent}88` : "none",
              }}
            />
          );
        })}
      </div>

      <div style={{ position: "relative", marginTop: 16, display: "flex", flexDirection: "column", gap: 9 }}>
        {CATS.map((c) => {
          const on = hot === c.name;
          return (
            <button
              key={c.name}
              type="button"
              onMouseEnter={() => setHot(c.name)}
              onMouseLeave={() => setHot(null)}
              onClick={() => setHot((h) => (h === c.name ? null : c.name))}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                border: 0,
                background: "transparent",
                color: t.ink,
                font: "inherit",
                fontSize: 13,
                padding: 0,
                cursor: "pointer",
                opacity: hot && !on ? 0.45 : 1,
              }}
            >
              <span style={{ width: 8, height: 8, borderRadius: 99, background: c.light >= 64 ? t.accent : A(t.dark ? c.light : 42), boxShadow: c.light >= 64 ? t.accentGlow : "none" }} />
              <span style={{ flex: 1, textAlign: "left", color: t.ink2 }}>{c.name}</span>
              <span style={{ fontFamily: MONO, fontVariantNumeric: "tabular-nums", fontSize: 12 }}>{clock(c.mins)}</span>
              <span style={{ width: 32, textAlign: "right", fontFamily: MONO, fontSize: 12, color: t.muted }}>{c.pct}%</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
