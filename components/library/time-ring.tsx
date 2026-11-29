"use client";

// Time Ring — single file, no dependencies besides React 18+.
// Copy this file into your app as components/time-ring.tsx and render <TimeRing />.

import { useEffect, useState } from "react";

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

const GOAL_MIN = 8 * 60;
const WEEK_BEFORE_TODAY_H = 30.7;

export default function TimeRing({
  theme = "dark",
  accent = { h: 145, s: 0.75, v: 0.87 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [mins, setMins] = useState(7 * 60 + 16);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setMins((m) => m + 1), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const frac = Math.min(1, mins / (GOAL_MIN || 1));
  const toGo = Math.max(0, GOAL_MIN - mins);
  const week = Math.round(WEEK_BEFORE_TODAY_H + mins / 60);
  const hh = String(Math.floor(mins / 60)).padStart(2, "0");
  const mm = String(mins % 60).padStart(2, "0");

  const size = 190;
  const c = size / 2;
  const N = 60;
  const rOut = 92;
  const head = frac * N;

  const btn = {
    height: 36,
    borderRadius: 10,
    border: `1px solid ${t.line}`,
    background: t.raised,
    color: t.ink,
    cursor: "pointer",
    fontFamily: SANS,
    fontSize: 11,
    fontWeight: 600,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  } as const;

  const ha = frac * Math.PI * 2 - Math.PI / 2;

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
      {t.dark && (
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(120% 60% at 50% 125%, ${t.accent}22, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5h4" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Time tracker</span>
        <span
          style={{
            marginLeft: "auto",
            padding: "3px 8px",
            borderRadius: 8,
            fontSize: 9.5,
            fontWeight: 600,
            color: t.accent,
            background: t.accentSoft,
            border: `1px solid ${t.accent}44`,
          }}
        >
          Goal 8h
        </span>
      </div>

      <div style={{ position: "relative", display: "grid", placeItems: "center", marginTop: 6 }}>
        <svg width={size} height={size} style={{ display: "block", overflow: "visible" }} role="img" aria-label={`${hh}:${mm} tracked of 8 hours`}>
          {Array.from({ length: N }).map((_, i) => {
            const a = (i / N) * Math.PI * 2 - Math.PI / 2;
            const lit = i < head;
            const major = i % 15 === 0;
            const len = major ? 14 : i % 5 === 0 ? 11 : 8;
            const lead = lit && i >= head - 1;
            return (
              <line
                key={i}
                x1={c + Math.cos(a) * (rOut - len)}
                y1={c + Math.sin(a) * (rOut - len)}
                x2={c + Math.cos(a) * rOut}
                y2={c + Math.sin(a) * rOut}
                stroke={lit ? t.accent : t.lineStrong}
                strokeWidth={major ? 2.200 : 1.600}
                strokeLinecap="round"
                opacity={lit ? (lead ? 1 : 0.55 + 0.45 * (i / (head || 1))) : 1}
              />
            );
          })}
          <circle cx={c} cy={c} r={58} fill={t.dark ? "#202020" : "#f6f6f5"} stroke={t.line} />
          <text x={c} y={c + 9} textAnchor="middle" fontSize="30" fontWeight="650" letterSpacing="-1" fill={t.ink}>
            {hh}:{mm}
          </text>
          {frac > 0 && (
            <g style={{ filter: `drop-shadow(0 0 5px ${t.accent}aa)` }}>
              <circle cx={c + Math.cos(ha) * (rOut - 4)} cy={c + Math.sin(ha) * (rOut - 4)} r="7" fill={t.dark ? "#f5f5f4" : "#ffffff"} stroke={t.accent} strokeWidth="2.500" />
            </g>
          )}
        </svg>
      </div>

      <div style={{ position: "relative", textAlign: "center", marginTop: 4 }}>
        <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
          {toGo > 0 ? `${toGo} MIN TO GOAL` : "GOAL REACHED"}
        </div>
        <div style={{ fontSize: 11, color: t.ink2, marginTop: 5, fontVariantNumeric: "tabular-nums" }}>
          Week total {week}h
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 12, position: "relative" }}>
        <button
          onClick={() => {
            setRunning(false);
            setMins(0);
          }}
          aria-label="Stop and reset"
          style={{ ...btn, width: 36 }}
        >
          <svg width="9" height="9" viewBox="0 0 10 10" fill={t.ink} aria-hidden>
            <rect x="1" y="1" width="8" height="8" rx="1.500" />
          </svg>
        </button>
        <button
          onClick={() => setRunning((r) => !r)}
          style={{
            ...btn,
            flex: 1,
            border: 0,
            background: t.accent,
            color: t.dark ? "#04180d" : "#ffffff",
            fontWeight: 650,
            boxShadow: t.accentGlow,
          }}
        >
          <svg width="9" height="9" viewBox="0 0 10 10" fill="currentColor" aria-hidden>
            {running ? (
              <path d="M1.500 1h2.500v8H1.500zM6 1h2.500v8H6z" />
            ) : (
              <path d="M2 1l7 4-7 4z" />
            )}
          </svg>
          {running ? "Pause" : "Start"}
        </button>
        <button onClick={() => setMins((m) => m + 15)} style={{ ...btn, padding: "0 12px" }}>
          <span style={{ color: t.muted }}>+</span> 15m
        </button>
      </div>
    </div>
  );
}
