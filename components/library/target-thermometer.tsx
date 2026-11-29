"use client";

// Target Thermometer — single file, no dependencies besides React 18+.
// Copy this file into your app as components/target-thermometer.tsx and render <TargetThermometer />.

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

const BASE = 162_000;
const TARGET = 250_000;
const DAYS_LEFT = 23;
const MARKS = [
  { label: "Stretch", value: 300_000 },
  { label: "Target", value: 250_000 },
  { label: "75%", value: 188_000 },
  { label: "50%", value: 125_000 },
  { label: "25%", value: 63_000 },
];
const DEALS = [
  { name: "Globex", amount: 18_000 },
  { name: "Initech", amount: 10_000 },
  { name: "Umbrella", amount: 42_000 },
  { name: "Hooli", amount: 6_000 },
];

function money(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  return `$${Math.round(n / 1000)}k`;
}

export default function TargetThermometer({
  theme = "dark",
  accent = { h: 148, s: 0.73, v: 0.86 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [logged, setLogged] = useState<string[]>([]);
  const booked = BASE + DEALS.filter((d) => logged.includes(d.name)).reduce((a, d) => a + d.amount, 0);
  const pct = booked / TARGET;
  const tube = 150;

  function toggle(name: string) {
    setLogged((cur) => (cur.includes(name) ? cur.filter((n) => n !== name) : [...cur, name]));
  }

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
          background: `radial-gradient(70% 40% at 18% 78%, ${t.accent}33, transparent 60%)`,
          pointerEvents: "none",
        }}
      />

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M10 14a4 4 0 1 0 4 0V5a2 2 0 1 0-4 0v9z" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Q4 bookings</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
          {DAYS_LEFT} DAYS LEFT
        </span>
      </div>

      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "36px 1fr", gap: 12, marginTop: 12 }}>
        <div style={{ position: "relative", height: tube + 28 }}>
          {[0.25, 0.5, 0.75, 1].map((mark) => (
            <span
              key={mark}
              style={{
                position: "absolute",
                left: 0,
                bottom: 22 + mark * tube,
                width: 8,
                height: 1,
                background: t.lineStrong,
              }}
            />
          ))}
          <div
            style={{
              position: "absolute",
              left: 14,
              bottom: 18,
              width: 14,
              height: tube,
              borderRadius: 8,
              background: t.sunken,
              border: `1px solid ${t.line}`,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 0,
                height: `${Math.min(100, pct * 100)}%`,
                background: `linear-gradient(to top, ${t.accent}, ${t.accentSoft})`,
                boxShadow: t.accentGlow,
              }}
            />
          </div>
          <div
            style={{
              position: "absolute",
              left: 7,
              bottom: 0,
              width: 28,
              height: 28,
              borderRadius: 99,
              background: t.accent,
              boxShadow: t.accentGlow,
            }}
          />
        </div>

        <div>
          <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
            {money(booked)}
          </div>
          <div style={{ marginTop: 2, fontSize: 12, color: t.ink2 }}>
            {Math.round(pct * 100)}% of {money(TARGET)}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 7, marginTop: 12 }}>
            {MARKS.map((mark) => {
              const hit = booked >= mark.value;
              return (
                <div key={mark.label} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: 99,
                      border: `1.5px solid ${hit ? t.accent : t.lineStrong}`,
                      background: hit ? t.accent : "transparent",
                      color: "#101010",
                      fontSize: 9,
                      display: "grid",
                      placeItems: "center",
                      fontWeight: 700,
                    }}
                  >
                    {hit ? "✓" : ""}
                  </span>
                  <span style={{ fontSize: 12.5, fontWeight: hit ? 650 : 450, color: hit ? t.ink : t.muted }}>{mark.label}</span>
                  <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 11, color: hit ? t.ink : t.muted }}>
                    {money(mark.value)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 14, fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
        LOG A CLOSED DEAL
      </div>
      <div style={{ position: "relative", display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
        {DEALS.map((deal) => {
          const on = logged.includes(deal.name);
          return (
            <button
              key={deal.name}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(deal.name)}
              style={{
                border: `1px solid ${on ? t.accent : t.line}`,
                borderRadius: 8,
                background: on ? t.accentSoft : t.raised,
                color: on ? t.accent : t.ink2,
                font: "inherit",
                fontSize: 11,
                padding: "5px 8px",
                cursor: "pointer",
              }}
            >
              {on ? "✓" : "+"} {deal.name} {money(deal.amount)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
