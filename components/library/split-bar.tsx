"use client";

// Split Bar — single file, no dependencies besides React 18+.
// Copy this file into your app as components/split-bar.tsx and render <SplitBar />.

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

const PARTS = [
  { name: "Design", hours: 44, pct: 55, opacity: 1, free: false },
  { name: "Build", hours: 16, pct: 20, opacity: 0.62, free: false },
  { name: "Meetings", hours: 8, pct: 10, opacity: 0.38, free: false },
  { name: "Free", hours: 12, pct: 15, opacity: 1, free: true },
];

export default function SplitBar({
  theme = "dark",
  accent = { h: 194, s: 0.74, v: 0.93 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [hot, setHot] = useState<string | null>(null);
  const booked = PARTS.filter((p) => !p.free).reduce((s, p) => s + p.hours, 0);
  const cap = PARTS.reduce((s, p) => s + p.hours, 0);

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% 120%, ${t.accent}18, transparent 55%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M4 7h16M4 12h11M4 17h14" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Project time</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
          {Math.round((booked / (cap || 1)) * 100)}% BOOKED
        </span>
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", alignItems: "baseline", gap: 8 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{booked}h</span>
        <span style={{ fontSize: 13, color: t.ink2 }}>of {cap}h capacity</span>
      </div>

      <div style={{ position: "relative", display: "flex", marginTop: 14 }}>
        {PARTS.map((p) => (
          <div key={p.name} style={{ width: `${p.pct}%`, textAlign: "center", fontFamily: MONO, fontSize: 9, color: hot === p.name ? t.ink : t.muted }}>
            {p.pct}%
          </div>
        ))}
      </div>
      <div style={{ position: "relative", display: "flex", height: 12, borderRadius: 6, overflow: "hidden", background: t.sunken, marginTop: 4 }} onMouseLeave={() => setHot(null)}>
        {PARTS.map((p) => (
          <div
            key={p.name}
            onMouseEnter={() => setHot(p.name)}
            style={{
              width: `${p.pct}%`,
              height: "100%",
              background: p.free
                ? `repeating-linear-gradient(90deg, ${t.lineStrong} 0 2px, transparent 2px 5px)`
                : t.accent,
              opacity: p.free ? 0.9 : hot && hot !== p.name ? p.opacity * 0.45 : p.opacity,
              boxShadow: p.name === "Design" && !hot ? t.accentGlow : "none",
              outline: hot === p.name ? `1px solid ${t.ink}` : "none",
              outlineOffset: -1,
            }}
          />
        ))}
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
        {PARTS.map((p) => (
          <button
            key={p.name}
            type="button"
            onClick={() => setHot(p.name)}
            onMouseEnter={() => setHot(p.name)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              border: 0,
              background: "transparent",
              color: t.ink,
              font: "inherit",
              fontSize: 13,
              padding: 0,
              cursor: "pointer",
              textAlign: "left",
              opacity: hot && hot !== p.name ? 0.55 : 1,
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: 2,
                background: p.free ? "transparent" : t.accent,
                opacity: p.free ? 1 : p.opacity,
                backgroundImage: p.free ? `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 3px)` : undefined,
                boxShadow: p.name === "Design" ? t.accentGlow : "none",
              }}
            />
            <span style={{ flex: 1, color: t.ink2 }}>{p.name}</span>
            <span style={{ fontFamily: MONO, fontVariantNumeric: "tabular-nums", width: 36, textAlign: "right" }}>{p.hours}h</span>
            <span style={{ fontFamily: MONO, fontVariantNumeric: "tabular-nums", width: 32, textAlign: "right", color: t.muted }}>{p.pct}%</span>
          </button>
        ))}
      </div>
    </div>
  );
}
