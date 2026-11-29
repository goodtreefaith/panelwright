"use client";

// Year in Review — single file, no dependencies besides React 18+.
// Copy this file into your app as components/year-in-review.tsx and render <YearInReview />.

import { useEffect, useRef, useState } from "react";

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

const HIGHLIGHTS: { label: string; value: string; note: string }[] = [
  { label: "Longest streak", value: "47 days", note: "Mar 3 – Apr 18" },
  { label: "Top category", value: "Running", note: "612 km total" },
  { label: "Most active month", value: "October", note: "31 workouts" },
];

const TARGET = 1284;

export default function YearInReview({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [n, setN] = useState(0);
  const [shared, setShared] = useState(false);
  const [run, setRun] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 1200);
      setN(Math.round(TARGET * (1 - Math.pow(1 - p, 3))));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [run]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const share = () => {
    setShared(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setShared(false), 2000);
  };

  return (
    <div
      style={{
        width: 340,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        overflow: "hidden",
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ padding: "18px 16px 16px", background: t.panel, borderBottom: `1px solid ${t.line}`, color: t.ink }}>
        <div>
          <div style={{ display: "flex", alignItems: "center" }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: t.ink2 }}>Your 2025 in review</span>
            <button
              aria-label="Replay animation"
              onClick={() => setRun((r) => r + 1)}
              style={{ marginLeft: "auto", border: `1px solid ${t.line}`, background: t.bg, color: t.ink2, borderRadius: 6, padding: "3px 8px", fontSize: 10.5, fontFamily: "inherit", cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}
            >
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4" />
              </svg>
              Replay
            </button>
          </div>
          <div style={{ fontSize: 56, fontWeight: 700, letterSpacing: "-0.05em", lineHeight: 1, marginTop: 14, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{n.toLocaleString()}</div>
          <div style={{ fontSize: 13, fontWeight: 500, marginTop: 4, color: t.ink2 }}>kilometers moved this year</div>
          <div style={{ fontSize: 10.5, marginTop: 3, color: t.muted }}>That&apos;s Lisbon to Kyiv, almost exactly.</div>
        </div>
      </div>

      <div style={{ padding: 16 }}>
        <div style={{ display: "grid", gap: 0 }}>
          {HIGHLIGHTS.map((h, i) => (
            <div key={h.label} style={{ display: "flex", alignItems: "center", padding: "9px 0", borderTop: i ? `1px solid ${t.line}` : 0 }}>
              <span style={{ fontSize: 11, color: t.muted, width: 112, flexShrink: 0 }}>{h.label}</span>
              <span style={{ fontSize: 12.5, fontWeight: 600 }}>{h.value}</span>
              <span style={{ marginLeft: "auto", fontSize: 10, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{h.note}</span>
            </div>
          ))}
        </div>

        <button
          onClick={share}
          aria-label="Share your year in review"
          style={{ marginTop: 10, width: "100%", height: 34, borderRadius: 8, border: 0, background: shared ? t.ok : t.ink, color: t.bg, fontSize: 11.5, fontWeight: 550, fontFamily: "inherit", cursor: "pointer", transition: "background .15s", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
        >
          {shared && (
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          )}
          {shared ? "Link copied" : "Share my year"}
        </button>
      </div>
    </div>
  );
}
