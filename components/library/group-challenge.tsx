"use client";

// Group Challenge — single file, no dependencies besides React 18+.
// Copy this file into your app as components/group-challenge.tsx and render <GroupChallenge />.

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
const GOAL = 50000;

type Member = { name: string; hue: number; steps: number };
const INITIAL: Member[] = [
  { name: "Mara Reyes", hue: 226, steps: 41200 },
  { name: "Ken Okafor", hue: 152, steps: 36800 },
  { name: "Ada Lim", hue: 38, steps: 28400 },
  { name: "Priya Nair", hue: 14, steps: 17900 },
];

const initials = (n: string) => n.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

export default function GroupChallenge({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [members, setMembers] = useState<Member[]>(INITIAL);
  const R = 25;
  const C = 2 * Math.PI * R;
  const team = members.reduce((s, m) => s + m.steps, 0);
  const teamGoal = GOAL * members.length;
  const sorted = [...members].sort((a, b) => b.steps - a.steps);

  const boost = (name: string) =>
    setMembers((p) => p.map((m) => (m.name === name ? { ...m, steps: Math.min(GOAL, m.steps + 2500) } : m)));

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
      <div style={{ display: "flex", alignItems: "center" }}>
        <div>
          <div style={{ fontSize: 11, color: t.muted }}>Weekly challenge</div>
          <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: "-0.02em", marginTop: 3 }}>50K Steps Showdown</div>
        </div>
        <span style={{ marginLeft: "auto", fontSize: 10, fontFamily: MONO, color: t.warn, background: `${t.warn}14`, border: `1px solid ${t.warn}38`, borderRadius: 4, padding: "2px 6px" }}>3d left</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6, marginTop: 15 }}>
        {members.map((m) => {
          const pct = Math.min(1, m.steps / (GOAL || 1));
          const c = `hsl(${m.hue} 55% 52%)`;
          const done = pct >= 1;
          return (
            <button
              key={m.name}
              onClick={() => boost(m.name)}
              aria-label={`${m.name}: ${Math.round(pct * 100)}% of goal. Add 2,500 steps`}
              style={{ all: "unset", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}
            >
              <span style={{ position: "relative", width: 60, height: 60 }}>
                <svg width="60" height="60" viewBox="0 0 60 60" style={{ transform: "rotate(-90deg)" }}>
                  <circle cx="30" cy="30" r={R} fill="none" stroke={t.line} strokeWidth="4" />
                  <circle cx="30" cy="30" r={R} fill="none" stroke={done ? t.ok : c} strokeWidth="4" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct)} style={{ transition: "stroke-dashoffset 0.5s cubic-bezier(.2,.9,.25,1)" }} />
                </svg>
                <span style={{ position: "absolute", inset: 8, borderRadius: 999, background: c, color: "#fff", display: "grid", placeItems: "center", fontSize: 11, fontWeight: 700 }}>
                  {done ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                  ) : (
                    initials(m.name)
                  )}
                </span>
              </span>
              <span style={{ fontSize: 10, color: t.ink2 }}>{m.name.split(" ")[0]}</span>
              <span style={{ fontSize: 10, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{(m.steps / 1000).toFixed(1)}k</span>
            </button>
          );
        })}
      </div>

      <div style={{ marginTop: 15, paddingTop: 12, borderTop: `1px solid ${t.line}` }}>
        <div style={{ display: "flex", alignItems: "baseline" }}>
          <span style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Team total</span>
          <span style={{ marginLeft: "auto", fontSize: 12, fontWeight: 600, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
            {team.toLocaleString()} <span style={{ color: t.muted, fontWeight: 400 }}>/ {teamGoal.toLocaleString()}</span>
          </span>
        </div>
        <div style={{ height: 4, borderRadius: 999, background: t.line, marginTop: 7, overflow: "hidden" }}>
          <div style={{ width: `${Math.min(100, (team / (teamGoal || 1)) * 100)}%`, height: "100%", background: t.accent, transition: "width 0.4s" }} />
        </div>
        <div style={{ fontSize: 10.5, color: t.ink2, marginTop: 8, display: "flex", alignItems: "center", gap: 5, flexWrap: "wrap" }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.warn} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8z" />
          </svg>
          {sorted[0].name.split(" ")[0]} leads by <span style={{ fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{(sorted[0].steps - sorted[1].steps).toLocaleString()}</span> steps
        </div>
      </div>
    </div>
  );
}
