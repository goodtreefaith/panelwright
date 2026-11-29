"use client";

// Streak Tracker — single file, no dependencies besides React 18+.
// Copy this file into your app as components/streak-tracker.tsx and render <StreakTracker />.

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';
const DAYS: string[] = ["M", "T", "W", "T", "F", "S", "S"];
const BEST = 21;

export default function StreakTracker({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [week, setWeek] = useState<boolean[]>([true, true, true, true, false, false, false]);
  const today = 4;
  const current = 12 + week.slice(0, today + 1).filter(Boolean).length - 4;
  const doneCount = week.filter(Boolean).length;

  const checkIn = () => setWeek((w) => w.map((d, i) => (i === today ? true : d)));
  const reset = () => setWeek([true, true, true, true, false, false, false]);
  const checkedToday = week[today];

  return (
    <div
      style={{
        width: 330,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center" }}>
        <span style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Daily streak</span>
        <span style={{ marginLeft: "auto", fontSize: 10, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{doneCount}/7 this week</span>
      </div>

      <div style={{ display: "flex", alignItems: "flex-end", gap: 10, marginTop: 10 }}>
        <span style={{ fontSize: 44, lineHeight: 0.9, animation: checkedToday ? "stflame 1.8s ease-in-out infinite" : "none", filter: checkedToday ? "none" : "grayscale(1)", opacity: checkedToday ? 1 : 0.5 }}>🔥</span>
        <div>
          <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: "-0.04em", lineHeight: 0.95, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{current}</div>
          <div style={{ fontSize: 11, color: t.ink2, marginTop: 3 }}>day streak</div>
        </div>
        <div style={{ marginLeft: "auto", textAlign: "right" }}>
          <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Best</div>
          <div style={{ fontSize: 16, fontWeight: 600, fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: t.ink2 }}>{BEST}</div>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16 }}>
        {DAYS.map((d, i) => {
          const done = week[i];
          const isToday = i === today;
          return (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
              <span
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 999,
                  display: "grid",
                  placeItems: "center",
                  background: done ? t.warn : "transparent",
                  border: `1.5px ${done ? "solid" : isToday ? "dashed" : "solid"} ${done ? t.warn : isToday ? t.warn : t.line}`,
                  color: done ? "#fff" : t.muted,
                  fontSize: 12,
                  fontWeight: 700,
                  transition: "all 0.2s",
                  boxShadow: isToday && !done ? `0 0 0 3px ${t.warn}22` : "none",
                }}
              >
                {done ? "✓" : ""}
              </span>
              <span style={{ fontSize: 10, fontFamily: MONO, color: isToday ? t.ink : t.muted, fontWeight: isToday ? 700 : 400 }}>{d}</span>
            </div>
          );
        })}
      </div>

      <div style={{ height: 3, borderRadius: 999, background: t.line, marginTop: 14, overflow: "hidden" }}>
        <div style={{ width: `${Math.min(100, (current / BEST) * 100)}%`, height: "100%", background: t.warn, transition: "width 0.3s" }} />
      </div>
      <div style={{ fontSize: 10, color: t.muted, marginTop: 5, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{Math.max(0, BEST - current + 1)} days to beat your best</div>

      <button
        onClick={checkedToday ? reset : checkIn}
        aria-label={checkedToday ? "Reset week" : "Check in for today"}
        style={{
          marginTop: 12,
          width: "100%",
          height: 34,
          borderRadius: 8,
          border: checkedToday ? `1px solid ${t.line}` : 0,
          background: checkedToday ? "transparent" : t.ink,
          color: checkedToday ? t.ink2 : t.bg,
          fontSize: 11.5,
          fontWeight: 550,
          fontFamily: "inherit",
          cursor: "pointer",
        }}
      >
        {checkedToday ? "Checked in ✓ · reset demo" : "Check in for today"}
      </button>
      <style>{`@keyframes stflame{0%,100%{transform:scale(1) rotate(-2deg)}50%{transform:scale(1.08) rotate(2deg)}}`}</style>
    </div>
  );
}
