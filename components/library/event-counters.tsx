"use client";

// Event Counters — single file, no dependencies besides React 18+.
// Copy this file into your app as components/event-counters.tsx and render <EventCounters />.

import { useEffect, useState } from "react";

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

type Ev = { name: string; rate: number; total: number; color: string };

const INITIAL: Ev[] = [
  { name: "page_view", rate: 142, total: 918204, color: "#4b5bd6" },
  { name: "click", rate: 88, total: 604117, color: "#1f8a5b" },
  { name: "api_request", rate: 61, total: 411882, color: "#b8791a" },
  { name: "signup_completed", rate: 3, total: 2140, color: "#4b5bd6" },
  { name: "error_thrown", rate: 1, total: 842, color: "#c0453a" },
];

export default function EventCounters({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [events, setEvents] = useState<Ev[]>(INITIAL);
  const [paused, setPaused] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      setEvents((prev) =>
        prev.map((e) => {
          const rate = Math.max(1, Math.round(e.rate + (Math.random() - 0.5) * Math.max(2, e.rate * 0.12)));
          return { ...e, rate, total: e.total + rate };
        }),
      );
      setTick((n) => n + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [paused]);

  const totalRate = events.reduce((a, e) => a + e.rate, 0);
  const maxRate = Math.max(...events.map((e) => e.rate), 1);

  return (
    <div
      style={{
        width: 344,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
        <span
          style={{
            width: 7,
            height: 7,
            borderRadius: 999,
            background: paused ? t.muted : t.ok,
            boxShadow: paused ? "none" : `0 0 0 3px ${t.ok}22`,
            animation: paused ? "none" : "ecpulse 1.4s ease-in-out infinite",
          }}
        />
        <span style={{ fontSize: 12, fontWeight: 600 }}>{paused ? "Paused" : "Streaming events"}</span>
        <button
          aria-label={paused ? "Resume stream" : "Pause stream"}
          onClick={() => setPaused((p) => !p)}
          style={{
            marginLeft: "auto",
            border: `1px solid ${t.line}`,
            background: t.panel,
            color: t.ink2,
            borderRadius: 6,
            padding: "2px 8px",
            fontSize: 10,
            fontFamily: MONO,
            cursor: "pointer",
          }}
        >
          {paused ? "▶ resume" : "❚❚ pause"}
        </button>
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 7, marginTop: 8 }}>
        <span style={{ fontSize: 32, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{totalRate}</span>
        <span style={{ fontSize: 11.5, color: t.muted }}>events / sec</span>
      </div>

      <div style={{ display: "grid", gap: 2, marginTop: 12 }}>
        {events.map((e) => (
          <div key={e.name} style={{ padding: "7px 0", borderTop: `1px solid ${t.line}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <span
                key={`${e.name}-${tick}`}
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 999,
                  background: e.color,
                  animation: paused ? "none" : "ecblip 1s ease-out",
                  flexShrink: 0,
                }}
              />
              <span style={{ fontFamily: MONO, fontSize: 11, color: t.ink, flex: 1 }}>{e.name}</span>
              <span style={{ fontFamily: MONO, fontSize: 10.5, color: e.name === "error_thrown" ? t.bad : t.ink2, fontVariantNumeric: "tabular-nums", width: 52, textAlign: "right" }}>
                {e.rate}/s
              </span>
              <span style={{ fontFamily: MONO, fontSize: 10.5, color: t.muted, fontVariantNumeric: "tabular-nums", width: 66, textAlign: "right" }}>
                {e.total.toLocaleString()}
              </span>
            </div>
            <div style={{ height: 3, borderRadius: 999, background: t.panel, marginTop: 6, marginLeft: 13, overflow: "hidden" }}>
              <div style={{ width: `${(e.rate / maxRate) * 100}%`, height: "100%", background: e.color, opacity: 0.7, borderRadius: 999, transition: "width .6s ease" }} />
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 8, fontSize: 10, fontFamily: MONO, color: t.muted }}>session total since 00:00 UTC</div>
      <style>{`@keyframes ecpulse{0%,100%{opacity:1}50%{opacity:.4}}@keyframes ecblip{0%{transform:scale(2.4);opacity:.4}100%{transform:scale(1);opacity:1}}`}</style>
    </div>
  );
}
