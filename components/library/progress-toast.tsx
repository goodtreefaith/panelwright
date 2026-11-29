"use client";

// Progress Toast — single file, no dependencies besides React 18+.
// Copy this file into your app as components/progress-toast.tsx and render <ProgressToast />.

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
const STEPS = ["Preparing build", "Running tests", "Deploying", "Warming up"];

export default function ProgressToast({
  theme = "dark",
  accent = { h: 195, s: 0.71, v: 0.91 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [pct, setPct] = useState(48);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(true);
  const wash = `hsl(${accent.h} ${accent.s * 100}% ${t.dark ? 66 : 46}% / 0.14)`;
  const running = visible && pct < 100;
  const step = Math.min(STEPS.length - 1, Math.floor(pct / 25));

  useEffect(() => {
    if (!visible || !playing) return;
    const id = window.setInterval(() => setPct((p) => (p >= 100 ? 100 : p + 1)), 120);
    return () => window.clearInterval(id);
  }, [visible, playing]);

  const start = () => {
    setVisible(true);
    setPct(8);
    setPlaying(true);
  };

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 14,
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
      <style>{`@keyframes pt-spin { to { transform: rotate(360deg); } }`}</style>
      {t.dark && <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(80% 40% at 50% 100%, ${wash}, transparent 70%)` }} />}
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "2px 2px 10px" }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M12 3 3 7.5 12 12l9-4.5L12 3z" />
            <path d="m3 12 9 4.5 9-4.5" />
            <path d="m3 16.5 9 4.5 9-4.5" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 600 }}>Background tasks</span>
          <button
            type="button"
            onClick={start}
            style={{
              marginLeft: "auto",
              display: "flex",
              alignItems: "center",
              gap: 5,
              borderRadius: 99,
              border: `1px solid ${t.line}`,
              background: t.raised,
              color: t.ink,
              font: "inherit",
              fontSize: 11,
              padding: "4px 8px",
              cursor: "pointer",
            }}
          >
            <svg width="10" height="10" viewBox="0 0 24 24" fill={t.accent} aria-hidden><path d="M8 5v14l12-7z" /></svg>
            Start a task
          </button>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 6, padding: "0 2px 10px" }}>
          <span style={{ fontSize: 26, fontWeight: 640, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{running ? 1 : 0}</span>
          <span style={{ fontSize: 12, color: t.ink2 }}>running</span>
        </div>

        {visible && (
          <div style={{ borderRadius: 16, border: `1px solid ${t.line}`, background: t.dark ? "#1c1c1c" : t.sunken, padding: 12, boxShadow: `inset 0 -24px 32px -20px hsl(${accent.h} ${accent.s * 100}% 50% / 0.18)` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={pct >= 100 ? t.ok : t.accent} strokeWidth="2.2" style={{ animation: playing && pct < 100 ? "pt-spin .8s linear infinite" : "none" }} aria-hidden>
                {pct >= 100 ? <path d="M5 12.5 10 17.5 19 7" /> : <path d="M12 3a9 9 0 1 1-7 3" />}
              </svg>
              <span style={{ fontSize: 12.5, fontWeight: 650 }}>{pct >= 100 ? "Deployed v2.9" : "Deploying v2.9"}</span>
              <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 11, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>{pct}%</span>
              <button type="button" aria-label={playing ? "Pause" : "Resume"} onClick={() => setPlaying((p) => !p)} style={iconBtn(t.muted)}>
                {playing ? (
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M7 5h3v14H7zM14 5h3v14h-3z" /></svg>
                ) : (
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M8 5v14l12-7z" /></svg>
                )}
              </button>
              <button type="button" aria-label="Dismiss" onClick={() => { setVisible(false); setPlaying(false); }} style={iconBtn(t.muted)}>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
              </button>
            </div>
            <div style={{ marginTop: 4, fontSize: 11, color: t.ink2 }}>{pct >= 100 ? "Live on production" : `${STEPS[step]} · step ${step + 1} of 4`}</div>
            <div style={{ position: "relative", height: 6, marginTop: 10, borderRadius: 99, background: t.sunken, overflow: "hidden" }}>
              <div aria-hidden style={{ position: "absolute", inset: 0, backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 4px)` }} />
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${pct}%`, background: t.accent, boxShadow: `0 0 12px hsl(${accent.h} ${accent.s * 100}% 62% / 0.45)` }} />
            </div>
            <button
              type="button"
              onClick={() => { setVisible(false); setPlaying(false); setPct(48); }}
              style={{ marginTop: 10, borderRadius: 8, border: `1px solid ${t.line}`, background: t.bg, color: t.ink, font: "inherit", fontSize: 11.5, padding: "5px 10px", cursor: "pointer" }}
            >
              Cancel
            </button>
          </div>
        )}
        {!visible && <div style={{ fontSize: 11.5, color: t.muted, padding: "8px 2px" }}>No tasks running.</div>}
      </div>
    </div>
  );
}

function iconBtn(color: string) {
  return { border: 0, background: "transparent", color, padding: 2, cursor: "pointer", display: "grid", placeItems: "center" } as const;
}
