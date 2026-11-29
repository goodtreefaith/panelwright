"use client";

// Step Loader — single file, no dependencies besides React 18+.
// Copy this file into your app as components/step-loader.tsx and render <StepLoader />.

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
const STEPS = ["Collecting", "Analysing", "Writing", "Formatting"];

export default function StepLoader({
  theme = "dark",
  accent = { h: 257, s: 0.6, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [pct, setPct] = useState(0);
  const [running, setRunning] = useState(false);
  const onInk = t.dark ? "#141414" : "#ffffff";
  const done = pct >= 100;
  const step = Math.min(STEPS.length - 1, Math.floor(pct / (100 / (STEPS.length || 1))));
  const remain = Math.max(1, Math.ceil(((100 - pct) / 100) * 7));

  useEffect(() => {
    if (!running || done) return;
    const id = window.setInterval(() => setPct((p) => Math.min(100, p + 1)), 70);
    return () => window.clearInterval(id);
  }, [running, done]);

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
      <style>{`@keyframes sl-spin { to { transform: rotate(360deg); } }`}</style>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden><path d="M12 2l1.6 6.2L20 10l-6.4 1.8L12 18l-1.6-6.2L4 10l6.4-1.8z" /></svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Q3 board report</span>
        <span style={{ marginLeft: "auto", borderRadius: 99, border: `1px solid ${t.line}`, color: t.muted, fontSize: 10, padding: "3px 8px" }}>4 steps</span>
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 14 }}>
        <span style={{ fontSize: 30, fontWeight: 680, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums", lineHeight: 1 }}>{pct}%</span>
        <span style={{ fontSize: 12, color: t.ink2 }}>
          {done ? "Ready to share" : running ? `about ${remain} s · step ${step + 1} of 4` : "about 7 s · 4 steps"}
        </span>
      </div>

      <div style={{ position: "relative", height: 8, marginTop: 12, borderRadius: 99, background: t.sunken, overflow: "hidden" }}>
        <div aria-hidden style={{ position: "absolute", inset: 0, backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 4px)` }} />
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${pct}%`, background: t.accent }} />
      </div>

      <div style={{ display: "grid", gap: 8, marginTop: 14 }}>
        {STEPS.map((label, i) => {
          const state = done || i < step ? "done" : running && i === step ? "run" : "wait";
          return (
            <div key={label} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: state === "wait" ? t.muted : t.ink }}>
              <span
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: 99,
                  border: state === "done" ? "none" : `1.5px solid ${state === "run" ? t.accent : t.lineStrong}`,
                  background: state === "done" ? t.accent : "transparent",
                  display: "grid",
                  placeItems: "center",
                  boxShadow: state === "run" ? `0 0 0 3px hsl(${accent.h} ${accent.s * 100}% 62% / 0.2)` : "none",
                }}
              >
                {state === "done" && (
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke={onInk} strokeWidth="3" aria-hidden><path d="M5 12.5 10 17.5 19 7" /></svg>
                )}
                {state === "run" && <span style={{ width: 8, height: 8, borderRadius: 99, border: `1.5px solid ${t.accent}`, borderTopColor: "transparent", animation: "sl-spin .7s linear infinite" }} />}
              </span>
              {label}
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => {
          if (running && !done) {
            setRunning(false);
            setPct(0);
            return;
          }
          setPct(0);
          setRunning(true);
        }}
        style={{
          marginTop: 16,
          width: "100%",
          border: 0,
          borderRadius: 10,
          padding: "11px 12px",
          background: running && !done ? t.raised : t.accent,
          color: running && !done ? t.ink : onInk,
          font: "inherit",
          fontSize: 13.5,
          fontWeight: 700,
          cursor: "pointer",
          boxShadow: running && !done ? "none" : `0 10px 24px -12px hsl(${accent.h} ${accent.s * 100}% 50% / 0.75)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
        }}
      >
        {running && !done ? "Cancel" : (
          <>
            <svg width="11" height="11" viewBox="0 0 24 24" fill={onInk} aria-hidden><path d="M8 5v14l12-7z" /></svg>
            {done ? "Generate again" : "Generate report"}
          </>
        )}
      </button>
    </div>
  );
}
