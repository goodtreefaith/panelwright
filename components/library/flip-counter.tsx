"use client";

// Flip Counter — single file, no dependencies besides React 18+.
// Copy this file into your app as components/flip-counter.tsx and render <FlipCounter />.

import { useEffect, useState } from "react";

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

export default function FlipCounter({
  theme = "dark",
  accent = { h: 151, s: 0.71, v: 0.83 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [count, setCount] = useState(1847);
  const [last, setLast] = useState(78);
  const [ago, setAgo] = useState(0);
  const digits = String(count).padStart(5, "0").slice(-5).split("");

  useEffect(() => {
    const clock = window.setInterval(() => setAgo((s) => s + 1), 1000);
    const orders = window.setInterval(() => {
      setCount((c) => c + 1);
      setLast(24 + Math.round(Math.random() * 140));
      setAgo(0);
    }, 5000);
    return () => {
      window.clearInterval(clock);
      window.clearInterval(orders);
    };
  }, []);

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
      <style>{`@keyframes pwFlip { from { transform: rotateX(-80deg); opacity: .4 } to { transform: none; opacity: 1 } }`}</style>
      {t.dark && (
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(90% 80% at 50% 130%, ${t.accent}30, transparent 62%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M5 7h14v12H5z" />
            <path d="M8 7V5h8v2M8 12h8" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Orders today</span>
          <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 5, fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.accent }}>
            <span style={{ width: 6, height: 6, borderRadius: 999, background: t.accent, boxShadow: t.accentGlow }} />
            LIVE
          </span>
        </div>

        <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
          {digits.map((digit, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                height: 72,
                borderRadius: 8,
                background: t.raised,
                border: `1px solid ${t.line}`,
                position: "relative",
                overflow: "hidden",
                perspective: 240,
                boxShadow: "inset 0 1px 0 rgba(255,255,255,0.06)",
              }}
            >
              <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: "50%", background: t.dark ? "rgba(255,255,255,0.035)" : "rgba(255,255,255,0.55)" }} />
              <div style={{ position: "absolute", left: 0, right: 0, top: "50%", height: 1, background: t.dark ? "#101010" : "rgba(0,0,0,0.14)", zIndex: 2 }} />
              <div
                key={`${i}-${digit}`}
                style={{
                  position: "relative",
                  zIndex: 1,
                  height: "100%",
                  display: "grid",
                  placeItems: "center",
                  fontSize: 34,
                  fontWeight: 600,
                  letterSpacing: "-0.03em",
                  fontVariantNumeric: "tabular-nums",
                  animation: "pwFlip .42s ease",
                }}
              >
                {digit}
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, fontSize: 11, color: t.muted }}>
          <span>
            Last order <span style={{ color: t.ink2, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>${last.toFixed(2)}</span>
          </span>
          <span style={{ fontFamily: MONO, letterSpacing: "0.08em", fontVariantNumeric: "tabular-nums" }}>{ago}S AGO</span>
        </div>
      </div>
    </div>
  );
}
