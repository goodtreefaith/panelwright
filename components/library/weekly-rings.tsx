"use client";

// Weekly Rings — single file, no dependencies besides React 18+.
// Copy this file into your app as components/weekly-rings.tsx and render <WeeklyRings />.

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

type Metric = "steps" | "water" | "sleep";
type Day = { key: string; short: string; full: string; value: number; future?: boolean };

const GOALS: Record<Metric, number> = { steps: 8000, water: 8, sleep: 8 };

const SETS: Record<Metric, { phrase: string; days: Day[] }> = {
  steps: {
    phrase: "8,000 steps a day",
    days: [
      { key: "Mo", short: "Mo", full: "Mon", value: 9640 },
      { key: "Tu", short: "Tu", full: "Tue", value: 8320 },
      { key: "We", short: "We", full: "Wed", value: 10110 },
      { key: "Th", short: "Th", full: "Thu", value: 6080 },
      { key: "Fr", short: "Fr", full: "Fri", value: 4640 },
      { key: "Sa", short: "Sa", full: "Sat", value: 8740 },
      { key: "Su", short: "Su", full: "Sun", value: 0, future: true },
    ],
  },
  water: {
    phrase: "8 glasses a day",
    days: [
      { key: "Mo", short: "Mo", full: "Mon", value: 8 },
      { key: "Tu", short: "Tu", full: "Tue", value: 8 },
      { key: "We", short: "We", full: "Wed", value: 5 },
      { key: "Th", short: "Th", full: "Thu", value: 8 },
      { key: "Fr", short: "Fr", full: "Fri", value: 6 },
      { key: "Sa", short: "Sa", full: "Sat", value: 6 },
      { key: "Su", short: "Su", full: "Sun", value: 0, future: true },
    ],
  },
  sleep: {
    phrase: "8 hours a night",
    days: [
      { key: "Mo", short: "Mo", full: "Mon", value: 8.2 },
      { key: "Tu", short: "Tu", full: "Tue", value: 8 },
      { key: "We", short: "We", full: "Wed", value: 6.5 },
      { key: "Th", short: "Th", full: "Thu", value: 8.4 },
      { key: "Fr", short: "Fr", full: "Fri", value: 8.1 },
      { key: "Sa", short: "Sa", full: "Sat", value: 7.4 },
      { key: "Su", short: "Su", full: "Sun", value: 0, future: true },
    ],
  },
};

function detail(metric: Metric, value: number, future: boolean) {
  if (future) return "Rest day";
  if (metric === "steps") return `${Math.round(value).toLocaleString()} steps of 8,000 steps`;
  if (metric === "water") return `${value} of 8 glasses`;
  return `${value}h of 8h`;
}

export default function WeeklyRings({
  theme = "dark",
  accent = { h: 40, s: 0.82, v: 0.97 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [metric, setMetric] = useState<Metric>("steps");
  const [selected, setSelected] = useState("Sa");
  const goal = GOALS[metric];
  const days = SETS[metric].days;
  const elapsed = days.filter((d) => !d.future);
  const met = elapsed.filter((d) => d.value >= goal).length;
  const day = days.find((d) => d.key === selected) ?? days[5];
  const pct = day.future ? 0 : Math.round((day.value / (goal || 1)) * 100);
  const bar = (met / (elapsed.length || 1)) * 100;
  const r = 13;
  const circ = 2 * Math.PI * r;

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
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinejoin="round" aria-hidden>
          <path d="M5 3v18M5 4h12l-2.4 3.5L17 11H5" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Daily goals</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 1, padding: 2, borderRadius: 7, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
          {(["steps", "water", "sleep"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setMetric(k)}
              aria-pressed={metric === k}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 7px",
                font: "inherit",
                fontSize: 9.5,
                cursor: "pointer",
                textTransform: "capitalize",
                background: metric === k ? t.raised : "transparent",
                color: metric === k ? t.ink : t.muted,
                boxShadow: metric === k ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {k[0].toUpperCase() + k.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", alignItems: "baseline", gap: 8 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{met}</span>
        <span style={{ fontSize: 12.5, color: t.ink2 }}>of {elapsed.length} days on goal · {SETS[metric].phrase}</span>
      </div>

      <div style={{ position: "relative", marginTop: 10, height: 7, borderRadius: 4, background: t.sunken, overflow: "hidden" }}>
        <div style={{ width: `${bar}%`, height: "100%", background: t.accent, boxShadow: t.accentGlow }} />
        <div style={{ position: "absolute", left: `${bar}%`, right: 0, top: 0, bottom: 0, backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 4px)` }} />
      </div>

      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", marginTop: 14 }}>
        {days.map((d) => {
          const frac = d.future ? 0 : Math.min(1, d.value / (goal || 1));
          const done = !d.future && d.value >= goal;
          const on = selected === d.key;
          return (
            <button
              key={d.key}
              type="button"
              onClick={() => setSelected(d.key)}
              style={{
                width: 42,
                border: on ? `1px solid ${t.lineStrong}` : "1px solid transparent",
                background: on ? t.raised : "transparent",
                borderRadius: 12,
                padding: "6px 0 7px",
                color: d.future ? t.muted : t.ink,
                font: "inherit",
                cursor: "pointer",
                opacity: d.future ? 0.55 : 1,
              }}
            >
              <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden>
                <circle cx="18" cy="18" r={r} fill="none" stroke={t.dark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)"} strokeWidth="3" />
                {frac > 0 && (
                  <circle
                    cx="18"
                    cy="18"
                    r={r}
                    fill="none"
                    stroke={t.accent}
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeDasharray={`${frac * circ} ${circ}`}
                    transform="rotate(-90 18 18)"
                    opacity={done ? 1 : 0.75}
                    style={{ filter: on && done ? `drop-shadow(0 0 4px ${t.accent})` : undefined }}
                  />
                )}
                {done && <path d="M12.2 18.2 16 21.6 23.6 13.8" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />}
              </svg>
              <span style={{ display: "block", fontSize: 10, color: on ? t.ink : t.muted, marginTop: 2 }}>{d.short}</span>
              <span style={{ display: "block", width: 4, height: 4, borderRadius: 99, margin: "4px auto 0", background: on ? t.accent : "transparent" }} />
            </button>
          );
        })}
      </div>

      <div style={{ position: "relative", marginTop: 12, padding: "10px 12px", borderRadius: 12, background: t.sunken, border: `1px solid ${t.line}`, display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 12.5 }}>
          <b style={{ fontWeight: 650 }}>{day.full}{day.key === "Sa" ? " · Today" : day.future ? " · Ahead" : ""}</b>
          <span style={{ color: t.ink2 }}> {detail(metric, day.value, !!day.future)}</span>
        </span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 12, fontWeight: 650, color: !day.future && pct >= 100 ? t.ok : t.ink2, fontVariantNumeric: "tabular-nums" }}>
          {day.future ? "—" : `${pct}%`}
        </span>
      </div>
    </div>
  );
}
