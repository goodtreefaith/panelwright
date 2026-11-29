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
  const flame = theme === "dark" ? "#e3874a" : "#c2611f";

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
        <span style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em" }}>Daily streak</span>
        <span style={{ marginLeft: "auto", fontSize: 10, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{doneCount}/7 this week</span>
      </div>

      <div style={{ display: "flex", alignItems: "flex-end", gap: 10, marginTop: 10 }}>
        <span style={{ width: 46, height: 46, borderRadius: 12, display: "grid", placeItems: "center", flexShrink: 0, color: checkedToday ? flame : t.muted, background: checkedToday ? `${flame}1a` : t.panel, border: `1px solid ${checkedToday ? `${flame}40` : t.line}`, transition: "all .2s" }}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3c1 3 4 5 4 9a4 4 0 01-8 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 0-8z" />
          </svg>
        </span>
        <div>
          <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: "-0.04em", lineHeight: 0.95, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{current}</div>
          <div style={{ fontSize: 11, color: t.ink2, marginTop: 3 }}>day streak</div>
        </div>
        <div style={{ marginLeft: "auto", textAlign: "right" }}>
          <div style={{ fontSize: 11, color: t.muted }}>Best</div>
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
                  background: done ? flame : "transparent",
                  border: `1.5px ${done ? "solid" : isToday ? "dashed" : "solid"} ${done || isToday ? flame : t.line}`,
                  color: done ? t.bg : t.muted,
                  transition: "all 0.2s",
                  boxSizing: "border-box",
                }}
              >
                {done && (
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                )}
              </span>
              <span style={{ fontSize: 10, fontFamily: MONO, color: isToday ? t.ink : t.muted, fontWeight: isToday ? 700 : 400 }}>{d}</span>
            </div>
          );
        })}
      </div>

      <div style={{ height: 3, borderRadius: 999, background: t.line, marginTop: 14, overflow: "hidden" }}>
        <div style={{ width: `${Math.min(100, (current / BEST) * 100)}%`, height: "100%", background: flame, transition: "width 0.3s" }} />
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
        {checkedToday ? "Checked in. Reset the demo week" : "Check in for today"}
      </button>
    </div>
  );
}
