"use client";

// Session Timeout — single file, no dependencies besides React 18+.
// Copy this file into your app as components/session-timeout.tsx and render <SessionTimeout />.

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

export default function SessionTimeout({
  theme = "dark",
  accent = { h: 41, s: 0.86, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [seconds, setSeconds] = useState(59);
  const [phase, setPhase] = useState<"idle" | "out" | "kept">("idle");
  const onInk = t.dark ? "#141414" : "#ffffff";

  useEffect(() => {
    if (phase !== "idle") return;
    const id = window.setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          setPhase("out");
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  const ticks = Array.from({ length: 60 }, (_, i) => {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const x1 = 60 + Math.cos(a) * 40;
    const y1 = 60 + Math.sin(a) * 40;
    const x2 = 60 + Math.cos(a) * 52;
    const y2 = 60 + Math.sin(a) * 52;
    const on = phase === "out" ? false : i < seconds;
    return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={on ? t.accent : t.lineStrong} strokeWidth={on ? 2.4 : 1.5} strokeLinecap="round" />;
  });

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
      <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 64, pointerEvents: "none", background: `linear-gradient(180deg, transparent, hsl(${accent.h} ${accent.s * 100}% 48% / 0.16))` }} />
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden><circle cx="12" cy="12" r="8" /><path d="M12 8v5l3 2" /></svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Session</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.14em", color: t.muted }}>{phase === "out" ? "SIGNED OUT" : phase === "kept" ? "ACTIVE" : "IDLE"}</span>
        </div>

        <div style={{ display: "grid", placeItems: "center", marginTop: 8 }}>
          <div style={{ position: "relative", width: 120, height: 120 }}>
            <svg width="120" height="120" viewBox="0 0 120 120" aria-hidden>{ticks}</svg>
            <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", textAlign: "center" }}>
              <div>
                <div style={{ fontSize: 28, fontWeight: 650, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{phase === "out" ? 0 : seconds}</div>
                <div style={{ marginTop: 3, fontFamily: MONO, fontSize: 8, letterSpacing: "0.16em", color: t.muted }}>SECONDS</div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ textAlign: "center", marginTop: 4 }}>
          <div style={{ fontSize: 15, fontWeight: 670 }}>{phase === "out" ? "Signed out" : phase === "kept" ? "You're still signed in" : "Still there?"}</div>
          <p style={{ margin: "6px auto 0", maxWidth: 280, fontSize: 11.5, lineHeight: 1.45, color: t.ink2 }}>
            {phase === "out"
              ? "The session closed. Unsaved changes are kept as a draft."
              : "For your security you'll be signed out soon. Unsaved changes are kept as a draft."}
          </p>
        </div>

        <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
          <button
            type="button"
            onClick={() => { setPhase("out"); setSeconds(0); }}
            style={{ flex: 1, borderRadius: 10, border: `1px solid ${t.line}`, background: t.raised, color: t.ink, font: "inherit", fontSize: 12.5, fontWeight: 600, padding: "9px 8px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M10 7V5a2 2 0 0 1 2-2h7v18h-7a2 2 0 0 1-2-2v-2" /><path d="M4 12h11M13 8l4 4-4 4" /></svg>
            Sign out
          </button>
          <button
            type="button"
            onClick={() => { setSeconds(59); setPhase("kept"); }}
            style={{ flex: 1.2, border: 0, borderRadius: 10, background: t.accent, color: onInk, font: "inherit", fontSize: 12.5, fontWeight: 700, padding: "9px 8px", cursor: "pointer" }}
          >
            Stay signed in
          </button>
        </div>
      </div>
    </div>
  );
}
