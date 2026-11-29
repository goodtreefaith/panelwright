"use client";

// Team Pulse — single file, no dependencies besides React 18+.
// Copy this file into your app as components/team-pulse.tsx and render <TeamPulse />.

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

const MOODS = [
  { id: "rough", label: "Rough", mouth: "M8 16c1.4-1.6 6.6-1.6 8 0" },
  { id: "meh", label: "Meh", mouth: "M8 15h8" },
  { id: "okay", label: "Okay", mouth: "M8 14.5c1.2 1 6.8 1 8 0" },
  { id: "good", label: "Good", mouth: "M8 14c1.6 2.2 6.4 2.2 8 0" },
  { id: "great", label: "Great", mouth: "M7.5 13.5c1.8 3 7.2 3 9 0" },
] as const;

export default function TeamPulse({
  theme = "dark",
  accent = { h: 253, s: 0.58, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const on = t.dark ? "#100818" : "#fff";
  const [mood, setMood] = useState<string | null>(null);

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}16, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
          <path d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Daily pulse</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.14em", color: t.muted }}>FRIDAY</span>
      </div>

      <div style={{ position: "relative", marginTop: 14, fontSize: 15, fontWeight: 620, letterSpacing: "-0.02em" }}>
        How are you feeling today?
      </div>

      <div style={{ position: "relative", display: "flex", gap: 6, marginTop: 14 }}>
        {MOODS.map((m) => {
          const onMood = mood === m.id;
          return (
            <button
              key={m.id}
              onClick={() => setMood(m.id)}
              aria-pressed={onMood}
              style={{
                flex: 1,
                borderRadius: 10,
                border: `1px solid ${onMood ? t.accent : t.line}`,
                background: onMood ? t.accent : t.dark ? "rgba(255,255,255,0.03)" : t.sunken,
                color: onMood ? on : t.ink,
                font: "inherit",
                cursor: "pointer",
                padding: "8px 2px 7px",
                boxShadow: onMood ? t.accentGlow : "none",
              }}
            >
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={onMood ? on : t.accent} strokeWidth="1.7" strokeLinecap="round" aria-hidden>
                <circle cx="12" cy="12" r="8" />
                <path d="M8.5 10h.01M15.5 10h.01" />
                <path d={m.mouth} />
              </svg>
              <div style={{ marginTop: 4, fontSize: 9.5, color: onMood ? on : t.muted }}>{m.label}</div>
            </button>
          );
        })}
      </div>

      {mood && (
        <div style={{ position: "relative", marginTop: 10, fontSize: 11.5, color: t.ink2 }}>
          Logged for Friday.
        </div>
      )}
    </div>
  );
}
