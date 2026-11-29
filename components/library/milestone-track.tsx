"use client";

// Milestone Track — single file, no dependencies besides React 18+.
// Copy this file into your app as components/milestone-track.tsx and render <MilestoneTrack />.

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

type Milestone = { title: string; date: string; note: string };

const MILESTONES: Milestone[] = [
  { title: "Kickoff", date: "Jan 12", note: "Scope signed off by all five stakeholders." },
  { title: "Alpha", date: "Feb 09", note: "Internal build shipped to 12 testers." },
  { title: "Beta", date: "Mar 16", note: "Invite-only beta, 240 accounts onboarded." },
  { title: "Launch", date: "Apr 22", note: "Public release and pricing page go live." },
  { title: "GA +30", date: "May 22", note: "First retention review and roadmap reset." },
];

const CURRENT = 2; // index of the in-progress milestone

export default function MilestoneTrack({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [sel, setSel] = useState(CURRENT);
  const n = MILESTONES.length;
  const fillPct = ((CURRENT + 0.45) / (n - 1)) * 100;
  const done = MILESTONES.filter((_, i) => i < CURRENT).length;

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>Release roadmap</div>
        <span style={{ marginLeft: "auto", fontSize: 10, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          {done} of {n} done
        </span>
      </div>

      <div style={{ position: "relative", height: 76, margin: "24px 14px 0" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 8, height: 3, borderRadius: 999, background: t.panel }} />
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 8,
            height: 3,
            width: `${Math.min(100, fillPct)}%`,
            borderRadius: 999,
            background: `linear-gradient(90deg, ${t.ok}, ${t.accent})`,
          }}
        />
        {MILESTONES.map((m, i) => {
          const left = (i / (n - 1)) * 100;
          const state = i < CURRENT ? "done" : i === CURRENT ? "current" : "todo";
          const active = sel === i;
          return (
            <button
              key={m.title}
              aria-label={`${m.title}, ${m.date}`}
              onClick={() => setSel(i)}
              style={{
                position: "absolute",
                left: `${left}%`,
                top: 0,
                transform: "translateX(-50%)",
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
              <span
                style={{
                  width: 19,
                  height: 19,
                  borderRadius: 999,
                  display: "grid",
                  placeItems: "center",
                  background: state === "done" ? t.ok : state === "current" ? t.bg : t.bg,
                  border: `2px solid ${state === "done" ? t.ok : state === "current" ? t.accent : t.line}`,
                  boxShadow: active ? `0 0 0 4px ${t.panel}` : "none",
                  transition: "box-shadow 0.15s ease",
                }}
              >
                {state === "done" && (
                  <svg width="10" height="10" viewBox="0 0 10 10">
                    <path d="M2 5.2 L4.2 7.2 L8 3" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
                {state === "current" && <span style={{ width: 7, height: 7, borderRadius: 999, background: t.accent }} />}
              </span>
              <span style={{ fontSize: 10.5, fontWeight: active ? 600 : 500, color: state === "todo" ? t.muted : t.ink, whiteSpace: "nowrap" }}>
                {m.title}
              </span>
              <span style={{ fontSize: 9.5, fontFamily: MONO, color: t.muted, marginTop: -3, fontVariantNumeric: "tabular-nums" }}>
                {m.date}
              </span>
            </button>
          );
        })}
      </div>

      <div style={{ marginTop: 14, background: t.panel, borderRadius: 10, padding: "10px 12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 600 }}>{MILESTONES[sel].title}</span>
          <span
            style={{
              fontSize: 9.5,
              fontFamily: MONO,
              padding: "1px 7px",
              borderRadius: 999,
              border: `1px solid ${t.line}`,
              background: t.bg,
              color: sel < CURRENT ? t.ok : sel === CURRENT ? t.accent : t.muted,
            }}
          >
            {sel < CURRENT ? "complete" : sel === CURRENT ? "in progress" : "upcoming"}
          </span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10.5, color: t.muted }}>{MILESTONES[sel].date}</span>
        </div>
        <div style={{ fontSize: 11, color: t.ink2, marginTop: 4, lineHeight: 1.45 }}>{MILESTONES[sel].note}</div>
      </div>
    </div>
  );
}
