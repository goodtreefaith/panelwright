"use client";

// Dot Score — single file, no dependencies besides React 18+.
// Copy this file into your app as components/dot-score.tsx and render <DotScore />.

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

const QUARTERS = [
  { id: "Q1", score: 76 },
  { id: "Q2", score: 84 },
  { id: "Q3", score: 91 },
  { id: "Q4", score: 97 },
] as const;

const GOAL = 90;

function grade(score: number) {
  if (score >= 95) return "Excellent";
  if (score >= 88) return "Strong";
  if (score >= 75) return "Good";
  if (score >= 60) return "Fair";
  return "Low";
}

export default function DotScore({
  theme = "dark",
  accent = { h: 341, s: 0.72, v: 0.99 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [q, setQ] = useState<(typeof QUARTERS)[number]["id"]>("Q4");
  const score = QUARTERS.find((item) => item.id === q)?.score ?? 97;
  const gap = score - GOAL;
  const label = grade(score);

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(80% 50% at 50% 100%, ${t.accent}22, transparent 65%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
          <path d="M7 4h10v3a5 5 0 0 1-10 0V4z" />
          <path d="M7 6H5a3 3 0 0 0 3 3M17 6h2a3 3 0 0 1-3 3M12 14v3M9 20h6" fill="none" stroke={t.accent} strokeWidth="1.6" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Team performance</span>
        <span
          style={{
            marginLeft: "auto",
            border: `1px solid ${t.accent}`,
            color: t.accent,
            background: t.accentSoft,
            borderRadius: 20,
            padding: "3px 8px",
            fontSize: 10.5,
          }}
        >
          {label}
        </span>
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", alignItems: "flex-start", gap: 2 }}>
        <span style={{ fontSize: 32, fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>{score}</span>
        <span style={{ fontSize: 14, color: t.ink2, marginTop: 4 }}>%</span>
      </div>
      <div style={{ position: "relative", marginTop: 4, fontSize: 12, color: t.ink2 }}>
        Goal {GOAL}% ·{" "}
        <span style={{ color: gap >= 0 ? t.ok : t.bad }}>
          {gap === 0 ? "on the goal" : `${Math.abs(gap)} points ${gap > 0 ? "above" : "below"}`}
        </span>
      </div>

      <div style={{ position: "relative", marginTop: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
          {Array.from({ length: 5 }, (_, i) => {
            const fill = Math.max(0, Math.min(1, (score - i * 20) / 20));
            const partial = fill > 0 && fill < 1;
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  aspectRatio: "1",
                  borderRadius: 999,
                  background: t.raised,
                  overflow: "hidden",
                  boxShadow: partial ? t.accentGlow : "none",
                }}
              >
                <div style={{ width: `${fill * 100}%`, height: "100%", background: t.accent, opacity: fill === 1 ? 1 : 0.95 }} />
              </div>
            );
          })}
        </div>
        <div style={{ position: "relative", marginTop: 10, height: 16 }}>
          <div
            aria-hidden
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 6,
              height: 6,
              backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 6px)`,
            }}
          />
          <div style={{ position: "absolute", left: `${GOAL}%`, top: 0, transform: "translateX(-50%)", textAlign: "center" }}>
            <div style={{ width: 1.5, height: 14, margin: "0 auto", background: t.ink }} />
            <div style={{ fontFamily: MONO, fontSize: 7, letterSpacing: "0.12em", color: t.muted, marginTop: 1 }}>GOAL</div>
          </div>
        </div>
      </div>

      <div
        style={{
          position: "relative",
          marginTop: 18,
          display: "flex",
          gap: 4,
          padding: 3,
          borderRadius: 10,
          background: t.sunken,
          border: `1px solid ${t.line}`,
        }}
      >
        {QUARTERS.map((item) => {
          const on = item.id === q;
          return (
            <button
              key={item.id}
              onClick={() => setQ(item.id)}
              aria-pressed={on}
              style={{
                flex: 1,
                border: on ? `1px solid ${t.accent}` : "1px solid transparent",
                borderRadius: 7,
                background: on ? t.raised : "transparent",
                color: on ? t.ink : t.muted,
                font: "inherit",
                fontSize: 11,
                padding: "5px 0",
                cursor: "pointer",
                boxShadow: on ? t.accentGlow : "none",
              }}
            >
              {item.id}
            </button>
          );
        })}
      </div>
    </div>
  );
}
