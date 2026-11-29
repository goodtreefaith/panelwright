"use client";

// Event Counters — single file, no dependencies besides React 18+.
// Copy this file into your app as components/event-counters.tsx and render <EventCounters />.

import { useState } from "react";

type Accent = { h: number; s: number; v: number };

function kit(theme: "light" | "dark", a: Accent) {
  const A = (l: number, s = a.s * 100) => `hsl(${a.h} ${s}% ${l}%)`;
  const dark = theme === "dark";
  return {
    dark,
    bg: dark ? "#181818" : "#ffffff",
    raised: dark ? "#202020" : "#f6f6f5",
    sunken: dark ? "#141414" : "#fafafa",
    ink: dark ? "#f5f5f4" : "#101010",
    ink2: dark ? "#a3a3a1" : "#4a4a48",
    muted: dark ? "#6f6f6d" : "#8a8a86",
    line: dark ? "rgba(255,255,255,0.075)" : "rgba(0,0,0,0.085)",
    lineStrong: dark ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.16)",
    accent: A(dark ? 66 : 46),
    accentSoft: A(dark ? 22 : 92),
    accentGlow: `0 0 20px ${A(62)}55`,
    ok: dark ? "#3ddc97" : "#12855a",
    warn: dark ? "#f0b354" : "#a86a10",
    bad: dark ? "#f2705f" : "#bf4132",
  };
}

const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

const EVENTS = [
  { id: "checkout", name: "checkout_completed", rate: 4, total: 525, seed: 1.2 },
  { id: "page", name: "page_view", rate: 63, total: 8111, seed: 2.4 },
  { id: "signup", name: "signup_started", rate: 8, total: 1298, seed: 3.1 },
  { id: "export", name: "export_csv", rate: 6, total: 922, seed: 4.2 },
  { id: "ai", name: "ai_summary_used", rate: 14, total: 2130, seed: 5.5 },
];

function bars(seed: number) {
  return Array.from({ length: 16 }, (_, i) => 0.28 + Math.abs(Math.sin(seed * 3 + i * 0.85)) * 0.72);
}

export default function EventCounters({
  theme = "dark",
  accent = { h: 224, s: 0.66, v: 0.98 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [pinned, setPinned] = useState("checkout");
  const perMinute = EVENTS.reduce((a, e) => a + e.rate, 0);

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 15,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <style>{`@keyframes pwLive { 50% { opacity: .35 } }`}</style>
      {t.dark && (
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(120% 70% at 50% -20%, ${t.accent}14, transparent 55%), radial-gradient(80% 40% at 50% 120%, ${t.accent}16, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M13 3 5 14h7l-1 7 8-11h-7l1-7z" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Live events</span>
          <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 5, fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.accent }}>
            <span style={{ width: 6, height: 6, borderRadius: 999, background: t.accent, boxShadow: t.accentGlow, animation: "pwLive 1.6s ease infinite" }} />
            LIVE
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 12 }}>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{perMinute}</span>
          <span style={{ fontSize: 12.5, color: t.ink2 }}>events a minute</span>
        </div>
        <div style={{ marginTop: 2, fontSize: 11.5, color: t.muted }}>Across {EVENTS.length} tracked events</div>

        <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 6 }}>
          {EVENTS.map((event) => {
            const on = pinned === event.id;
            const heights = bars(event.seed);
            return (
              <button
                key={event.id}
                type="button"
                aria-pressed={on}
                onClick={() => setPinned(event.id)}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr auto auto",
                  gap: 8,
                  alignItems: "center",
                  textAlign: "left",
                  borderRadius: 10,
                  border: `1px solid ${on ? `${t.accent}77` : t.line}`,
                  background: on ? t.accentSoft : "transparent",
                  color: t.ink,
                  font: "inherit",
                  padding: "7px 8px",
                  cursor: "pointer",
                  boxShadow: on ? t.accentGlow : "none",
                }}
              >
                <span style={{ minWidth: 0 }}>
                  <span style={{ display: "block", fontFamily: MONO, fontSize: 11.5, fontWeight: 650, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {event.name}
                  </span>
                  <span style={{ display: "block", marginTop: 2, fontFamily: MONO, fontSize: 9.5, color: t.muted }}>
                    {event.rate}/min
                  </span>
                </span>
                <span style={{ display: "flex", alignItems: "flex-end", gap: 1.5, height: 18 }}>
                  {heights.map((h, i) => (
                    <span
                      key={i}
                      style={{
                        width: 2,
                        height: 4 + h * 14,
                        borderRadius: 1,
                        background: t.accent,
                        opacity: on ? 0.45 + h * 0.55 : 0.28 + h * 0.25,
                      }}
                    />
                  ))}
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontFamily: MONO, fontSize: 12, fontWeight: 650, fontVariantNumeric: "tabular-nums" }}>
                    {event.total.toLocaleString()}
                  </span>
                  <svg width="11" height="11" viewBox="0 0 24 24" fill={on ? t.accent : "none"} stroke={on ? t.accent : t.muted} strokeWidth="2" aria-hidden>
                    <path d="M9 3.5h6l-1 6.5h3.2L12 20.5 6.8 10H10L9 3.5z" strokeLinejoin="round" />
                  </svg>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
