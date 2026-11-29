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
      <div style={{ position: "relative", padding: "18px 16px 16px", background: `linear-gradient(140deg, hsl(236 62% 52%), hsl(268 58% 52%) 60%, hsl(330 60% 54%))`, color: "#fff" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(circle at 1px 1px, rgba(255,255,255,.25) 1px, transparent 0)", backgroundSize: "11px 11px", opacity: 0.5 }} />
        <div style={{ position: "relative" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <span style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, opacity: 0.85 }}>Your 2025 in review</span>
            <button
              aria-label="Replay animation"
              onClick={() => setRun((r) => r + 1)}
              style={{ marginLeft: "auto", border: 0, background: "rgba(255,255,255,.2)", color: "#fff", borderRadius: 6, padding: "2px 7px", fontSize: 10, fontFamily: MONO, cursor: "pointer" }}
            >
              ↻ replay
            </button>
          </div>
          <div style={{ fontSize: 56, fontWeight: 700, letterSpacing: "-0.05em", lineHeight: 1, marginTop: 14, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{n.toLocaleString()}</div>
          <div style={{ fontSize: 13, fontWeight: 500, marginTop: 4, opacity: 0.95 }}>kilometers moved this year</div>
          <div style={{ fontSize: 10.5, marginTop: 3, opacity: 0.8 }}>That&apos;s Lisbon to Kyiv, almost exactly.</div>
        </div>
      </div>

      <div style={{ padding: 16 }}>
        <div style={{ display: "grid", gap: 0 }}>
          {HIGHLIGHTS.map((h, i) => (
            <div key={h.label} style={{ display: "flex", alignItems: "center", padding: "9px 0", borderTop: i ? `1px solid ${t.line}` : 0 }}>
              <span style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted, width: 108 }}>{h.label}</span>
              <span style={{ fontSize: 12.5, fontWeight: 600 }}>{h.value}</span>
              <span style={{ marginLeft: "auto", fontSize: 10, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{h.note}</span>
            </div>
          ))}
        </div>

        <button
          onClick={share}
          aria-label="Share your year in review"
          style={{ marginTop: 10, width: "100%", height: 34, borderRadius: 8, border: 0, background: shared ? t.ok : t.ink, color: shared ? "#fff" : t.bg, fontSize: 11.5, fontWeight: 550, fontFamily: "inherit", cursor: "pointer", transition: "background .15s" }}
        >
          {shared ? "✓ Link copied" : "Share my year"}
        </button>
      </div>
    </div>
  );
}
