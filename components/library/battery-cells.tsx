"use client";

// Battery Cells — single file, no dependencies besides React 18+.
// Copy this file into your app as components/battery-cells.tsx and render <BatteryCells />.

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

const CELLS = 5;
const CHARGE = 27;

export default function BatteryCells({
  theme = "dark",
  accent = { h: 148, s: 0.74, v: 0.82 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100) => `hsl(${accent.h} ${s}% ${l}%)`;
  const [plugged, setPlugged] = useState(true);

  const filled = (CHARGE / 100) * CELLS;
  const fullCells = Math.floor(filled);
  const partial = filled - fullCells;
  const low = !plugged && CHARGE < 30;
  const hue = low ? (t.dark ? "#f0b354" : "#a86a10") : t.accent;
  const glow = low ? "0 0 20px #f0b35455" : t.accentGlow;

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
      <style>{`@keyframes bat-breathe { 0%, 100% { opacity: 0.62 } 50% { opacity: 1 } }`}</style>
      {t.dark && (
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(90% 70% at 50% 120%, ${low ? "#f0b354" : A(62)}2a, transparent 62%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={hue} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M4 10v4a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-1h1.5a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1H17V8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v2z" />
          <path d="M8 12h2" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Headphones</span>
        <button
          onClick={() => setPlugged((p) => !p)}
          aria-pressed={plugged}
          style={{
            marginLeft: "auto",
            display: "flex",
            alignItems: "center",
            gap: 4,
            border: `1px solid ${plugged ? hue : t.line}`,
            background: plugged ? (low ? "#f0b35422" : t.accentSoft) : "transparent",
            color: plugged ? hue : t.muted,
            borderRadius: 20,
            padding: "3px 8px 3px 6px",
            font: "inherit",
            fontSize: 10.5,
            cursor: "pointer",
          }}
        >
          <svg width="10" height="10" viewBox="0 0 24 24" fill={plugged ? hue : "none"} stroke={plugged ? hue : t.muted} strokeWidth="2" aria-hidden>
            <path d="M13 2 4 14h7l-1 8 10-14h-7l0-6z" />
          </svg>
          {plugged ? "Plugged in" : "On battery"}
        </button>
      </div>

      <div style={{ position: "relative", marginTop: 16, display: "flex", alignItems: "flex-start", gap: 2 }}>
        <span style={{ fontSize: 32, fontWeight: 600, letterSpacing: "-0.03em", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>
          {CHARGE}
        </span>
        <span style={{ fontSize: 14, color: t.ink2, marginTop: 4 }}>%</span>
      </div>
      <div style={{ position: "relative", marginTop: 4, fontSize: 12, color: t.ink2 }}>
        {plugged ? "49 min to full" : "1 h 18 min left"}
      </div>

      <div style={{ position: "relative", marginTop: 16, display: "flex", alignItems: "center", gap: 4 }}>
        <div
          style={{
            flex: 1,
            display: "flex",
            gap: 5,
            padding: 6,
            borderRadius: 14,
            background: t.sunken,
            border: `1px solid ${t.line}`,
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.04)",
          }}
        >
          {Array.from({ length: CELLS }, (_, i) => {
            const amount = i < fullCells ? 1 : i === fullCells ? partial : 0;
            const charging = plugged && i === fullCells && partial > 0;
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: 52,
                  borderRadius: 8,
                  background: t.raised,
                  backgroundImage: `repeating-linear-gradient(180deg, ${t.line} 0 1px, transparent 1px 7px)`,
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                {amount > 0 && (
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      top: 0,
                      bottom: 0,
                      width: `${amount * 100}%`,
                      borderRadius: 8,
                      background: `linear-gradient(180deg, ${A(t.dark ? 72 : 52)} 0%, ${hue} 100%)`,
                      boxShadow: i === 0 || charging ? glow : "none",
                      animation: charging ? "bat-breathe 1.7s ease-in-out infinite" : "none",
                      opacity: low ? 0.9 : 1,
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
        <div style={{ width: 5, height: 18, borderRadius: 2, background: t.raised, border: `1px solid ${t.line}` }} />
      </div>

      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", marginTop: 10, fontSize: 11, color: t.ink2 }}>
        <span>{plugged ? "Charging" : low ? "Low" : "Discharging"}</span>
        <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted }}>
          {fullCells} of {CELLS} cells
        </span>
      </div>
    </div>
  );
}
