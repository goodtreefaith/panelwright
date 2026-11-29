"use client";

// Milestone Track — single file, no dependencies besides React 18+.
// Copy this file into your app as components/milestone-track.tsx and render <MilestoneTrack />.

import { useState } from "react";

const THEME = {
  light: {
    bg: "#ffffff", panel: "#f7f6f3", ink: "#141312", ink2: "#4a4741",
    muted: "#8a857c", line: "#e4e0d8", accent: "#4b5bd6", ok: "#1f8a5b",
    warn: "#b8791a", bad: "#c0453a",
  },
  dark: {
    bg: "#171716", panel: "#201f1e", ink: "#f4f2ed", ink2: "#c4c0b8",
    muted: "#8a857c", line: "#2e2c29", accent: "#8b95ff", ok: "#4ecf9a",
    warn: "#e0ac54", bad: "#f07d70",
  },
};

const MONO = "ui-monospace, monospace";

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
