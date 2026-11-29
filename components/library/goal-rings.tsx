"use client";

// Goal Rings — single file, no dependencies besides React 18+.
// Copy this file into your app as components/goal-rings.tsx and render <GoalRings />.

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

const GOALS = [
  { id: "revenue", name: "Revenue", value: "$82.4k", goal: "$100k", pct: 0.824, label: "82%" },
  { id: "users", name: "New users", value: "1,920", goal: "3,000", pct: 0.64, label: "64%" },
  { id: "retention", name: "Retention", value: "91%", goal: "100%", pct: 0.91, label: "91%" },
];

export default function GoalRings({
  theme = "dark",
  accent = { h: 40, s: 0.75, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [active, setActive] = useState("revenue");
  const current = GOALS.find((g) => g.id === active) ?? GOALS[0];
  const met = GOALS.filter((g) => g.pct >= 1).length;
  const rings = [
    { id: "revenue", r: 58, count: 64 },
    { id: "users", r: 44, count: 48 },
    { id: "retention", r: 30, count: 36 },
  ];

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 15,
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
            background: `radial-gradient(70% 80% at 28% 70%, ${t.accent}22, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
            <circle cx="12" cy="12" r="8" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="12" cy="12" r="1" fill={t.accent} />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Monthly goals</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
            {met} OF {GOALS.length} MET
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
          <svg width="168" height="168" viewBox="0 0 160 160" role="img" aria-label={`${current.name} ${current.label}`}>
            {rings.map((ring) => {
              const goal = GOALS.find((g) => g.id === ring.id) ?? GOALS[0];
              const on = ring.id === active;
              return Array.from({ length: ring.count }, (_, i) => {
                const ang = -Math.PI / 2 + (i / ring.count) * Math.PI * 2;
                const lit = i / ring.count < goal.pct;
                const x1 = 80 + Math.cos(ang) * (ring.r - 6);
                const y1 = 80 + Math.sin(ang) * (ring.r - 6);
                const x2 = 80 + Math.cos(ang) * (ring.r + 1);
                const y2 = 80 + Math.sin(ang) * (ring.r + 1);
                return (
                  <line
                    key={`${ring.id}-${i}`}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={lit ? t.accent : t.lineStrong}
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    opacity={lit ? (on ? 1 : 0.38) : 0.55}
                  />
                );
              });
            })}
            <text x="80" y="78" textAnchor="middle" fontSize="22" fontWeight="650" fill={t.ink} fontFamily={SANS}>
              {current.label}
            </text>
            <text x="80" y="92" textAnchor="middle" fontSize="7" letterSpacing="1.1" fill={t.muted} fontFamily={MONO}>
              {current.name.toUpperCase()}
            </text>
          </svg>

          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
            {GOALS.map((goal) => {
              const on = goal.id === active;
              return (
                <button
                  key={goal.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setActive(goal.id)}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                    gap: 2,
                    border: 0,
                    background: "transparent",
                    color: t.ink,
                    font: "inherit",
                    padding: 0,
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: on ? t.ink2 : t.muted }}>
                    <span style={{ width: 6, height: 6, borderRadius: 999, background: t.accent, opacity: on ? 1 : 0.35, boxShadow: on ? t.accentGlow : "none" }} />
                    {goal.name}
                  </span>
                  <span style={{ fontSize: 14, fontWeight: 650, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums" }}>
                    {goal.value}
                    <span style={{ color: t.muted, fontWeight: 500, fontSize: 12 }}> / {goal.goal}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
