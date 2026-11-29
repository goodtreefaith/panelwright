"use client";

// Skill Radar — single file, no dependencies besides React 18+.
// Copy this file into your app as components/skill-radar.tsx and render <SkillRadar />.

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

const AXES = ["Commits", "Code review", "Issues", "Pull requests", "Docs"];
const YOU = [74, 92, 68, 60, 51];
const TEAM = [62, 55, 74, 66, 71];

const SIZE = 250;
const CX = 125;
const CY = 118;
const R = 74;

function at(i: number, value: number, radius = R) {
  const a = -Math.PI / 2 + (i / AXES.length) * Math.PI * 2;
  const rr = (value / 100) * radius;
  return [CX + Math.cos(a) * rr, CY + Math.sin(a) * rr] as const;
}

function poly(values: number[]) {
  return values.map((v, i) => at(i, v).join(",")).join(" ");
}

export default function SkillRadar({
  theme = "dark",
  accent = { h: 340, s: 0.7, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [hover, setHover] = useState<number | null>(null);
  const [showYou, setShowYou] = useState(true);
  const [showTeam, setShowTeam] = useState(true);
  const avg = Math.round(YOU.reduce((s, n) => s + n, 0) / (YOU.length || 1));
  const peak = YOU.indexOf(Math.max(...YOU));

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
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Engineering profile</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>AVG {avg}</span>
      </div>

      <svg width="100%" viewBox={`0 0 ${SIZE} 228`} style={{ display: "block", marginTop: 4 }} role="img" aria-label="Radar of your engineering profile against the team average" onMouseLeave={() => setHover(null)}>
        {[25, 50, 75, 100].map((level) => (
          <polygon key={level} points={poly(AXES.map(() => level))} fill="none" stroke={t.line} strokeDasharray="1.5 3" />
        ))}
        {AXES.map((_, i) => {
          const [x, y] = at(i, 100);
          return <line key={i} x1={CX} y1={CY} x2={x} y2={y} stroke={hover === i ? t.lineStrong : t.line} />;
        })}
        {showTeam && (
          <polygon points={poly(TEAM)} fill="none" stroke={t.ink2} strokeWidth="1.3" strokeDasharray="3 3" opacity="0.85" />
        )}
        {showYou && (
          <>
            <polygon points={poly(YOU)} fill={t.accent} opacity="0.18" stroke={t.accent} strokeWidth="1.6" style={{ filter: `drop-shadow(0 0 6px ${t.accent}88)` }} />
            {YOU.map((v, i) => {
              const [x, y] = at(i, v);
              const hot = i === peak;
              return <circle key={i} cx={x} cy={y} r={hot ? 3.4 : 2.6} fill={t.accent} opacity={hot ? 1 : 0.7} style={{ filter: hot ? `drop-shadow(0 0 5px ${t.accent})` : undefined }} />;
            })}
          </>
        )}
        {AXES.map((name, i) => {
          const [x, y] = at(i, 100, R + 22);
          const anchor = Math.abs(x - CX) < 8 ? "middle" : x < CX ? "end" : "start";
          return (
            <text key={name} x={x} y={y + 3} textAnchor={anchor} fontSize="10" fontFamily={SANS} fill={hover === i ? t.ink : t.ink2} style={{ cursor: "pointer" }} onMouseEnter={() => setHover(i)}>
              {name}
            </text>
          );
        })}
        {AXES.map((_, i) => {
          const [x, y] = at(i, 100);
          return (
            <line key={`hit-${i}`} x1={CX} y1={CY} x2={x} y2={y} stroke="transparent" strokeWidth="16" style={{ cursor: "pointer" }} onMouseEnter={() => setHover(i)} />
          );
        })}
      </svg>

      <div style={{ position: "relative", textAlign: "center", fontSize: 11, color: t.muted, minHeight: 16 }}>
        {hover === null ? "Hover an axis to compare" : `${AXES[hover]} · You ${YOU[hover]} · Team ${TEAM[hover]}`}
      </div>

      <div style={{ position: "relative", display: "flex", justifyContent: "center", gap: 8, marginTop: 10 }}>
        <button
          type="button"
          onClick={() => setShowYou((v) => !v)}
          aria-pressed={showYou}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            border: `1px solid ${t.line}`,
            background: showYou ? t.raised : "transparent",
            color: showYou ? t.ink : t.muted,
            borderRadius: 8,
            padding: "4px 10px",
            font: "inherit",
            fontSize: 11,
            cursor: "pointer",
          }}
        >
          <span style={{ width: 7, height: 7, borderRadius: 99, background: t.accent, boxShadow: showYou ? t.accentGlow : "none", opacity: showYou ? 1 : 0.4 }} />
          You
        </button>
        <button
          type="button"
          onClick={() => setShowTeam((v) => !v)}
          aria-pressed={showTeam}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            border: `1px solid ${t.line}`,
            background: showTeam ? t.raised : "transparent",
            color: showTeam ? t.ink : t.muted,
            borderRadius: 8,
            padding: "4px 10px",
            font: "inherit",
            fontSize: 11,
            cursor: "pointer",
          }}
        >
          <span style={{ width: 12, height: 0, borderTop: `1.5px dashed ${t.ink2}` }} />
          Team avg
        </button>
      </div>
    </div>
  );
}
