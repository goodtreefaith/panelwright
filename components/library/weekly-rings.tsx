"use client";

// Weekly Rings — single file, no dependencies besides React 18+.
// Copy this file into your app as components/weekly-rings.tsx and render <WeeklyRings />.

import { useState } from "react";

const THEME = {
  light: {
    bg: "#ffffff", panel: "#f2f5f6", ink: "#0d1417", ink2: "#39474d",
    muted: "#5f6d73", line: "#dbe2e5", accent: "#0a6c86", ok: "#1b7f4c",
    warn: "#9a6200", bad: "#b8322a",
  },
  dark: {
    bg: "#111517", panel: "#182023", ink: "#ecf1f3", ink2: "#b6c3c8",
    muted: "#869399", line: "#263136", accent: "#56c3dc", ok: "#4fcf95",
    warn: "#e3ae4c", bad: "#f07a6c",
  },
};

const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

type Day = { d: string; done: number; goal: number; mins: number };

const DAYS: Day[] = [
  { d: "Mon", done: 5, goal: 5, mins: 48 },
  { d: "Tue", done: 4, goal: 5, mins: 41 },
  { d: "Wed", done: 5, goal: 5, mins: 52 },
  { d: "Thu", done: 3, goal: 5, mins: 29 },
  { d: "Fri", done: 5, goal: 5, mins: 55 },
  { d: "Sat", done: 2, goal: 5, mins: 18 },
  { d: "Sun", done: 0, goal: 5, mins: 0 },
];

const TODAY = 5; // Saturday

export default function WeeklyRings({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [sel, setSel] = useState(TODAY);
  const size = 36;
  const stroke = 4.5;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;

  const totalDone = DAYS.reduce((a, d) => a + d.done, 0);
  const totalGoal = DAYS.reduce((a, d) => a + d.goal, 0) || 1;
  const streak = 1;
  const full = DAYS.filter((d) => d.done >= d.goal).length;
  const s = DAYS[sel];

  return (
    <div
      style={{
        width: 340,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-end" }}>
        <div>
          <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>
            This week
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginTop: 2 }}>
            <span style={{ fontSize: 30, fontWeight: 600, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums" }}>{totalDone}</span>
            <span style={{ fontSize: 13, color: t.muted }}>/ {totalGoal} sessions</span>
          </div>
        </div>
        <div style={{ marginLeft: "auto", textAlign: "right" }}>
          <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Streak</div>
          <div style={{ fontSize: 15, fontWeight: 600, fontVariantNumeric: "tabular-nums", color: t.warn }}>{streak} day</div>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16 }}>
        {DAYS.map((d, i) => {
          const frac = Math.min(1, d.done / (d.goal || 1));
          const complete = frac >= 1;
          const active = sel === i;
          const color = complete ? t.ok : frac >= 0.5 ? t.accent : t.warn;
          return (
            <button
              key={d.d}
              aria-label={`${d.d}: ${d.done} of ${d.goal} sessions`}
              onClick={() => setSel(i)}
              style={{
                background: "none",
                border: "none",
                padding: 0,
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 6,
                fontFamily: "inherit",
              }}
            >
              <div style={{ position: "relative", width: size, height: size, transform: active ? "scale(1.1)" : "scale(1)", transition: "transform 0.15s ease" }}>
                <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
                  <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={t.panel} strokeWidth={stroke} />
                  <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={r}
                    fill="none"
                    stroke={color}
                    strokeWidth={stroke}
                    strokeLinecap="round"
                    strokeDasharray={`${circ * frac} ${circ}`}
                    style={{ transition: "stroke-dasharray 0.5s ease" }}
                  />
                </svg>
                <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
                  {complete ? (
                    <svg width="12" height="12" viewBox="0 0 12 12">
                      <path d="M2.5 6.3 L5 8.6 L9.5 3.6" fill="none" stroke={t.ok} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    <span style={{ fontSize: 10, fontFamily: MONO, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>{d.done}</span>
                  )}
                </div>
              </div>
              <span style={{ fontSize: 10, fontFamily: MONO, color: active ? t.ink : t.muted, fontWeight: active ? 600 : 400 }}>
                {d.d.slice(0, 1)}
              </span>
              <span style={{ width: 4, height: 4, borderRadius: 999, background: i === TODAY ? t.accent : "transparent", marginTop: -3 }} />
            </button>
          );
        })}
      </div>

      <div style={{ marginTop: 14, background: t.panel, borderRadius: 10, padding: "10px 12px", display: "flex", alignItems: "center" }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 600 }}>{s.d}{sel === TODAY ? " · today" : ""}</div>
          <div style={{ fontSize: 10.5, color: t.muted, marginTop: 1 }}>
            {s.done >= s.goal ? "Goal reached" : s.done === 0 ? "No sessions logged" : `${s.goal - s.done} to go`}
          </div>
        </div>
        <div style={{ marginLeft: "auto", textAlign: "right", fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
          <div style={{ fontSize: 13, color: t.ink }}>{s.done}/{s.goal}</div>
          <div style={{ fontSize: 10, color: t.muted }}>{s.mins} min</div>
        </div>
      </div>

      <div style={{ marginTop: 10, fontSize: 10.5, color: t.muted }}>
        {full} of 7 days complete · best day <span style={{ color: t.ink2 }}>Fri</span>
      </div>
    </div>
  );
}
