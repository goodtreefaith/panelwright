"use client";

// Team Pulse — single file, no dependencies besides React 18+.
// Copy this file into your app as components/team-pulse.tsx and render <TeamPulse />.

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

type Level = { emoji: string; label: string; score: number };

const LEVELS: Level[] = [
  { emoji: "😄", label: "Great", score: 5 },
  { emoji: "🙂", label: "Good", score: 4 },
  { emoji: "😐", label: "Okay", score: 3 },
  { emoji: "😕", label: "Meh", score: 2 },
  { emoji: "😣", label: "Rough", score: 1 },
];

// Votes per level (Great → Rough) for the last 6 weeks, oldest first.
const WEEKS: { label: string; votes: number[] }[] = [
  { label: "W43", votes: [4, 8, 7, 4, 2] },
  { label: "W44", votes: [5, 8, 6, 4, 2] },
  { label: "W45", votes: [4, 7, 8, 5, 3] },
  { label: "W46", votes: [6, 9, 6, 3, 1] },
  { label: "W47", votes: [7, 9, 5, 3, 1] },
  { label: "W48", votes: [9, 9, 5, 2, 1] },
];

const avg = (votes: number[]) => {
  const n = votes.reduce((a, b) => a + b, 0) || 1;
  return votes.reduce((a, v, i) => a + v * LEVELS[i].score, 0) / n;
};

export default function TeamPulse({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [mine, setMine] = useState<number | null>(null);

  const cur = WEEKS[WEEKS.length - 1].votes.map((v, i) => (mine === i ? v + 1 : v));
  const total = cur.reduce((a, b) => a + b, 0) || 1;
  const max = Math.max(...cur) || 1;
  const score = avg(cur);
  const prev = avg(WEEKS[WEEKS.length - 2].votes);
  const diff = score - prev;
  const trend = [...WEEKS.slice(0, -1).map((w) => avg(w.votes)), score];
  const lo = Math.min(...trend) - 0.1;
  const hi = Math.max(...trend) + 0.1;
  const pts = trend.map((v, i) => `${(i / (trend.length - 1 || 1)) * 70},${22 - ((v - lo) / (hi - lo || 1)) * 20}`).join(" ");

  const colors = [t.ok, t.ok, t.warn, t.warn, t.bad];

  return (
    <div
      style={{
        width: 340,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Team pulse · Week 48</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 7, marginTop: 5 }}>
            <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{score.toFixed(2)}</span>
            <span style={{ fontSize: 11, color: t.muted, fontFamily: MONO }}>/ 5</span>
            <span style={{ fontSize: 10, fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: diff >= 0 ? t.ok : t.bad }}>
              {diff >= 0 ? "▲" : "▼"} {Math.abs(diff).toFixed(2)}
            </span>
          </div>
        </div>
        <svg width="70" height="26" viewBox="0 0 70 24" style={{ marginLeft: "auto", marginTop: 8, overflow: "visible" }}>
          <polyline points={pts} fill="none" stroke={t.accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="70" cy={pts.split(" ")[trend.length - 1].split(",")[1]} r="2.6" fill={t.accent} />
        </svg>
      </div>

      <div style={{ marginTop: 12, display: "grid", gap: 6 }}>
        {LEVELS.map((l, i) => {
          const mineHere = mine === i;
          return (
            <button
              key={l.label}
              aria-label={`Vote ${l.label}`}
              aria-pressed={mineHere}
              onClick={() => setMine(mineHere ? null : i)}
              style={{ display: "flex", alignItems: "center", gap: 8, border: 0, background: "transparent", padding: 0, cursor: "pointer", fontFamily: "inherit", color: t.ink }}
            >
              <span style={{ fontSize: 15, width: 20, textAlign: "center", filter: mine !== null && !mineHere ? "grayscale(.6)" : "none" }}>{l.emoji}</span>
              <span style={{ fontSize: 10.5, color: t.ink2, width: 34, textAlign: "left" }}>{l.label}</span>
              <div style={{ flex: 1, height: 9, borderRadius: 999, background: t.panel, border: `1px solid ${t.line}`, overflow: "hidden", boxSizing: "border-box" }}>
                <div style={{ width: `${(cur[i] / max) * 100}%`, height: "100%", borderRadius: 999, background: colors[i], opacity: mine === null || mineHere ? 1 : 0.55, transition: "width .3s ease, opacity .2s" }} />
              </div>
              <span style={{ fontSize: 10, fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: t.muted, width: 28, textAlign: "right" }}>{Math.round((cur[i] / total) * 100)}%</span>
            </button>
          );
        })}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, paddingTop: 10, borderTop: `1px solid ${t.line}`, fontSize: 10, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
        <span>{total} of 28 responded</span>
        <span>{mine === null ? "tap an emoji to vote" : `you voted ${LEVELS[mine].label.toLowerCase()}`}</span>
      </div>
    </div>
  );
}
