"use client";

// Burndown Chart — single file, no dependencies besides React 18+.
// Copy this file into your app as components/burndown-chart.tsx and render <BurndownChart />.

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

const INITIAL_ACTUAL = [60, 56, 57, 52, 46, 40];
const INITIAL_BURNS = [4, 5, 5, 6, 6];
const INITIAL_SCOPES = [{ day: 2, add: 6 }];
const PLAN = 60;
const SPRINT = 10;

export default function BurndownChart({
  theme = "dark",
  accent = { h: 18, s: 0.87, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100) => `hsl(${accent.h} ${s}% ${l}%)`;
  const [actual, setActual] = useState<number[]>(INITIAL_ACTUAL);
  const [burns, setBurns] = useState<number[]>(INITIAL_BURNS);
  const [scopes, setScopes] = useState<{ day: number; add: number }[]>(INITIAL_SCOPES);

  const day = actual.length - 1;
  const left = actual[day] ?? 0;
  const done = burns.reduce((a, b) => a + b, 0);
  const trail = burns.slice(-3);
  const velocity = trail.length ? trail.reduce((a, b) => a + b, 0) / trail.length : 0;
  const forecast = velocity > 0 ? day + left / velocity : day;
  const late = forecast - SPRINT;

  const plotW = 300;
  const plotH = 120;
  const xMax = Math.max(SPRINT, day, Math.ceil(forecast));
  const yMax = Math.max(PLAN, ...actual, 1);
  const xOf = (d: number) => (d / (xMax || 1)) * plotW;
  const yOf = (v: number) => plotH - (v / yMax) * plotH;

  const actualPts = actual.map((v, i) => `${i ? "L" : "M"}${xOf(i).toFixed(1)},${yOf(v).toFixed(1)}`).join(" ");
  const area = `${actualPts} L${xOf(day).toFixed(1)},${plotH} L0,${plotH} Z`;
  const ideal = `M0,${yOf(PLAN)} L${xOf(SPRINT)},${yOf(0)}`;
  const fEndDay = Math.min(xMax, forecast);
  const fEndVal = Math.max(0, left - velocity * (fEndDay - day));
  const forecastPath = `M${xOf(day)},${yOf(left)} L${xOf(fEndDay)},${yOf(fEndVal)}`;

  const complete = () => {
    if (left <= 0) return;
    const burn = Math.min(6, left);
    setBurns((b) => [...b, burn]);
    setActual((a) => [...a, Math.max(0, (a[a.length - 1] ?? 0) - burn)]);
  };
  const addScope = () => {
    setScopes((s) => [...s, { day, add: 4 }]);
    setActual((a) => a.map((v, i) => (i === a.length - 1 ? v + 4 : v)));
  };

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(100% 70% at 50% 100%, ${A(48)}22, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
          <path d="M12 3c2 3 3 5 3 7a3 3 0 1 1-6 0c0-2 1-4 3-7z" />
          <path d="M9 14c.4 3 1.4 5 3 7 1.6-2 2.6-4 3-7" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Sprint 24</span>
        <span
          style={{
            marginLeft: "auto",
            border: `1px solid ${late > 0.15 ? t.accent : t.ok}`,
            color: late > 0.15 ? t.accent : t.ok,
            background: late > 0.15 ? t.accentSoft : "transparent",
            borderRadius: 20,
            padding: "3px 8px",
            fontSize: 10,
            display: "flex",
            alignItems: "center",
            gap: 4,
          }}
        >
          <span style={{ width: 5, height: 5, borderRadius: 3, background: late > 0.15 ? t.accent : t.ok }} />
          {left <= 0 ? "Finished" : late > 0.15 ? `${late.toFixed(1)} days late` : `${Math.abs(late).toFixed(1)} days ahead`}
        </span>
      </div>

      <div style={{ position: "relative", marginTop: 10, display: "flex", alignItems: "baseline", gap: 6 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{Math.round(left)}</span>
        <span style={{ fontSize: 12, color: t.ink2 }}>pts left · day {day} of {SPRINT}</span>
      </div>

      <svg width={plotW} height={plotH + 18} style={{ display: "block", marginTop: 6 }} role="img" aria-label="Sprint burndown">
        {[0.25, 0.5, 0.75].map((g) => (
          <line key={g} x1={0} x2={plotW} y1={plotH * g} y2={plotH * g} stroke={t.line} />
        ))}
        <path d={area} fill={t.accent} opacity={0.18} />
        <path d={ideal} fill="none" stroke={t.muted} strokeWidth="1.2" strokeDasharray="4 3" />
        <path d={forecastPath} fill="none" stroke={t.accent} strokeWidth="1.3" strokeDasharray="1.5 3" opacity={0.7} />
        <path d={actualPts} fill="none" stroke={t.accent} strokeWidth="2" />
        <circle cx={xOf(day)} cy={yOf(left)} r={4.5} fill={t.bg} stroke={t.accent} strokeWidth="2" style={{ filter: `drop-shadow(0 0 5px ${t.accent})` }} />
        {scopes.map((s, i) => (
          <g key={`${s.day}-${i}`}>
            <line x1={xOf(s.day)} x2={xOf(s.day)} y1={yOf((actual[s.day] ?? left) + 8)} y2={yOf(actual[s.day] ?? left)} stroke={t.accent} strokeWidth="1" />
            <text x={xOf(s.day) + 3} y={yOf((actual[s.day] ?? left) + 6)} fontSize="8" fontFamily={MONO} fill={t.accent}>
              +{s.add}
            </text>
          </g>
        ))}
        {Array.from({ length: xMax + 1 }, (_, i) => (
          <text key={i} x={xOf(i)} y={plotH + 12} textAnchor="middle" fontSize="8" fontFamily={MONO} fill={i === day ? t.ink : t.muted} fontWeight={i === day ? 700 : 400}>
            {i}
          </text>
        ))}
      </svg>

      <div style={{ position: "relative", display: "flex", gap: 12, marginTop: 4, fontSize: 9, color: t.muted }}>
        <span style={{ display: "flex", alignItems: "center", gap: 4 }}><span style={{ width: 12, height: 2, background: t.accent }} /> Actual</span>
        <span style={{ display: "flex", alignItems: "center", gap: 4 }}><span style={{ width: 12, height: 0, borderTop: `1.5px dashed ${t.muted}` }} /> Ideal</span>
        <span style={{ display: "flex", alignItems: "center", gap: 4 }}><span style={{ width: 12, height: 0, borderTop: `1.5px dotted ${t.accent}` }} /> Forecast</span>
      </div>

      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 10 }}>
        {[
          ["Velocity", `${velocity.toFixed(1)}/day`],
          ["Done", `${done} pts`],
          ["Forecast", `Day ${forecast.toFixed(1)}`],
        ].map(([k, v]) => (
          <div key={k}>
            <div style={{ fontFamily: MONO, fontSize: 8, letterSpacing: "0.1em", color: t.muted }}>{k?.toUpperCase()}</div>
            <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2 }}>{v}</div>
          </div>
        ))}
      </div>

      <div style={{ position: "relative", display: "flex", gap: 8, marginTop: 12 }}>
        <button
          onClick={complete}
          style={{
            flex: 1,
            border: 0,
            background: t.accent,
            color: t.dark ? "#1c100c" : "#fff",
            borderRadius: 8,
            padding: "8px 10px",
            font: "inherit",
            fontSize: 12,
            fontWeight: 650,
            cursor: "pointer",
            boxShadow: t.accentGlow,
          }}
        >
          ✓ Complete 6
        </button>
        <button
          onClick={addScope}
          style={{
            border: `1px solid ${t.line}`,
            background: "transparent",
            color: t.ink,
            borderRadius: 8,
            padding: "8px 10px",
            font: "inherit",
            fontSize: 12,
            cursor: "pointer",
          }}
        >
          + Scope
        </button>
        <button
          onClick={() => {
            setActual(INITIAL_ACTUAL);
            setBurns(INITIAL_BURNS);
            setScopes(INITIAL_SCOPES);
          }}
          aria-label="Reset sprint"
          style={{
            width: 34,
            border: `1px solid ${t.line}`,
            background: "transparent",
            color: t.ink2,
            borderRadius: 8,
            cursor: "pointer",
          }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M3 12a9 9 0 1 0 3-6.7" />
            <path d="M3 4v6h6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
