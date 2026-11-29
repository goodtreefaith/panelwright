"use client";

// Product Tour — single file, no dependencies besides React 18+.
// Copy this file into your app as components/product-tour.tsx and render <ProductTour />.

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

const STEPS: { title: string; body: string; target: number }[] = [
  { title: "Create your first board", body: "Boards keep a project's tasks, files and chat in one place.", target: 0 },
  { title: "Invite your team", body: "Add teammates by email. They'll see this board the moment they join.", target: 1 },
  { title: "Track progress", body: "Switch to the timeline to see what's slipping before it does.", target: 2 },
  { title: "You're set", body: "Press ? any time to see keyboard shortcuts.", target: 3 },
];

const NAV: string[] = ["Boards", "People", "Timeline", "Help"];

export default function ProductTour({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [i, setI] = useState(1);
  const [skipped, setSkipped] = useState(false);

  const s = STEPS[i];
  const last = i === STEPS.length - 1;

  if (skipped) {
    return (
      <div style={{ width: 340, padding: 22, border: `1px dashed ${t.line}`, borderRadius: 14, textAlign: "center", color: t.muted, fontSize: 11.5, fontFamily: MONO, boxSizing: "border-box" }}>
        tour skipped ·{" "}
        <button
          onClick={() => {
            setSkipped(false);
            setI(0);
          }}
          style={{ border: 0, background: "transparent", color: t.accent, cursor: "pointer", font: "inherit" }}
        >
          restart
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        width: 340,
        background: t.panel,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 14,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", gap: 6, background: t.bg, border: `1px solid ${t.line}`, borderRadius: 9, padding: 5 }}>
        {NAV.map((n, idx) => {
          const on = idx === s.target;
          return (
            <div
              key={n}
              style={{
                flex: 1,
                textAlign: "center",
                fontSize: 10.5,
                padding: "6px 0",
                borderRadius: 6,
                color: on ? t.ink : t.muted,
                fontWeight: on ? 600 : 400,
                background: on ? t.panel : "transparent",
                boxShadow: on ? `0 0 0 2px ${t.accent}66` : "none",
                transition: "all .2s ease",
              }}
            >
              {n}
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", paddingLeft: `calc(${(s.target + 0.5) * 25}% - 6px)`, transition: "padding .25s ease", marginTop: 4 }}>
        <div style={{ width: 12, height: 12, background: t.bg, borderLeft: `1px solid ${t.line}`, borderTop: `1px solid ${t.line}`, transform: "rotate(45deg)", marginBottom: -7, position: "relative", zIndex: 1 }} />
      </div>

      <div
        key={i}
        style={{
          background: t.bg,
          border: `1px solid ${t.line}`,
          borderRadius: 11,
          padding: 13,
          boxShadow: "0 14px 30px -20px rgba(0,0,0,.45)",
          animation: "ptin .25s ease",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <span style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.accent }}>
            Step {i + 1} of {STEPS.length}
          </span>
          <button aria-label="Close tour" onClick={() => setSkipped(true)} style={{ marginLeft: "auto", border: 0, background: "transparent", color: t.muted, cursor: "pointer", padding: 0, display: "grid", placeItems: "center" }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <div style={{ fontSize: 13.5, fontWeight: 600, letterSpacing: "-0.01em", marginTop: 6 }}>{s.title}</div>
        <div style={{ fontSize: 11, color: t.ink2, marginTop: 4, lineHeight: 1.5 }}>{s.body}</div>

        <div style={{ display: "flex", alignItems: "center", marginTop: 13 }}>
          <div style={{ display: "flex", gap: 5 }}>
            {STEPS.map((_, idx) => (
              <button
                key={idx}
                aria-label={`Go to step ${idx + 1}`}
                onClick={() => setI(idx)}
                style={{
                  width: idx === i ? 16 : 6,
                  height: 6,
                  borderRadius: 999,
                  border: 0,
                  padding: 0,
                  cursor: "pointer",
                  background: idx === i ? t.accent : idx < i ? `${t.accent}77` : t.line,
                  transition: "all .2s ease",
                }}
              />
            ))}
          </div>
          <div style={{ marginLeft: "auto", display: "flex", gap: 6, alignItems: "center" }}>
            {!last && (
              <button onClick={() => setSkipped(true)} style={{ border: 0, background: "transparent", color: t.muted, fontSize: 11, fontFamily: "inherit", cursor: "pointer" }}>
                Skip
              </button>
            )}
            {i > 0 && (
              <button
                onClick={() => setI(i - 1)}
                aria-label="Previous step"
                style={{ height: 28, padding: "0 10px", borderRadius: 7, border: `1px solid ${t.line}`, background: "transparent", color: t.ink2, fontSize: 11, fontFamily: "inherit", cursor: "pointer" }}
              >
                Back
              </button>
            )}
            <button
              onClick={() => (last ? setI(0) : setI(i + 1))}
              aria-label={last ? "Finish tour" : "Next step"}
              style={{ height: 28, padding: "0 12px", borderRadius: 7, border: 0, background: t.ink, color: t.bg, fontSize: 11, fontWeight: 550, fontFamily: "inherit", cursor: "pointer" }}
            >
              {last ? "Done" : "Next"}
            </button>
          </div>
        </div>
      </div>

      <style>{`@keyframes ptin{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}
