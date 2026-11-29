"use client";

// Traffic Sources — single file, no dependencies besides React 18+.
// Copy this file into your app as components/traffic-sources.tsx and render <TrafficSources />.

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

const CHANNELS = [
  { id: "organic", name: "Organic search", visits: 41280, delta: 12.4, opacity: 1 },
  { id: "direct", name: "Direct", visits: 22950, delta: 3.1, opacity: 0.72 },
  { id: "referral", name: "Referral", visits: 14210, delta: -4.8, opacity: 0.5 },
  { id: "social", name: "Social", visits: 9830, delta: 22.7, opacity: 0.34 },
  { id: "email", name: "Email", visits: 5420, delta: 1.9, opacity: 0.2 },
];

export default function TrafficSources({
  theme = "dark",
  accent = { h: 191, s: 0.78, v: 0.93 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [off, setOff] = useState<string[]>([]);
  const active = CHANNELS.filter((c) => !off.includes(c.id));
  const total = active.reduce((a, c) => a + c.visits, 0);

  function toggle(id: string) {
    setOff((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  }

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 16,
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
      {t.dark && (
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <circle cx="12" cy="12" r="8" />
          <path d="M4 12h16M12 4c2.5 2.8 2.5 13.2 0 16M12 4c-2.5 2.8-2.5 13.2 0 16" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Acquisition channels</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
          LAST 30 DAYS
        </span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 8, marginTop: 12 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          {total.toLocaleString()}
        </span>
        <span style={{ fontSize: 13, color: t.ink2 }}>visits</span>
      </div>
      <div style={{ position: "relative", marginTop: 2, fontSize: 12, color: t.muted }}>
        Across {active.length} {active.length === 1 ? "channel" : "channels"}
      </div>

      <div style={{ position: "relative", display: "flex", gap: 3, height: 10, marginTop: 14 }}>
        {active.length === 0 && <div style={{ flex: 1, borderRadius: 3, background: t.raised }} />}
        {active.map((c) => (
          <div
            key={c.id}
            style={{
              width: `${(c.visits / (total || 1)) * 100}%`,
              borderRadius: 3,
              background: t.accent,
              opacity: c.opacity,
              boxShadow: c.opacity === 1 ? t.accentGlow : "none",
            }}
          />
        ))}
      </div>
      <div
        aria-hidden
        style={{
          position: "relative",
          height: 6,
          marginTop: 6,
          backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 8px)`,
          opacity: 0.7,
        }}
      />

      <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 2, marginTop: 8 }}>
        {CHANNELS.map((c) => {
          const excluded = off.includes(c.id);
          const share = total === 0 || excluded ? 0 : (c.visits / total) * 100;
          const up = c.delta >= 0;
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={!excluded}
              onClick={() => toggle(c.id)}
              style={{
                display: "grid",
                gridTemplateColumns: "14px 1fr auto auto auto",
                gap: 8,
                alignItems: "center",
                border: 0,
                borderRadius: 8,
                background: "transparent",
                padding: "5px 2px",
                cursor: "pointer",
                font: "inherit",
                color: t.ink,
                textAlign: "left",
                opacity: excluded ? 0.38 : 1,
              }}
            >
              <span style={{ width: 8, height: 8, borderRadius: 2, background: t.accent, opacity: c.opacity }} />
              <span style={{ fontSize: 12.5 }}>{c.name}</span>
              <span style={{ fontFamily: MONO, fontSize: 11, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>
                {excluded ? "—" : c.visits.toLocaleString()}
              </span>
              <span style={{ fontFamily: MONO, fontSize: 11, color: t.ink, width: 42, textAlign: "right" }}>
                {excluded ? "" : `${share.toFixed(1)}%`}
              </span>
              <span style={{ fontFamily: MONO, fontSize: 11, width: 52, textAlign: "right", color: up ? t.ok : t.bad }}>
                {up ? "↑" : "↓"} {Math.abs(c.delta).toFixed(1)}%
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
