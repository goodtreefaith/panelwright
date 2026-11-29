"use client";

// Product Tour — single file, no dependencies besides React 18+.
// Copy this file into your app as components/product-tour.tsx and render <ProductTour />.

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

const STEPS = [
  { title: "Search anything", body: "Jump to any widget, page or setting.", hint: "Press ⌘K from anywhere." },
  { title: "Start something new", body: "Boards, docs and tasks open from one button.", hint: "It stays in the corner on every page." },
  { title: "Watch the number", body: "Revenue updates as payments land.", hint: "This week closed at $12.4k." },
  { title: "Use the rail", body: "Search, inbox, calendar and settings live here.", hint: "Arrow keys move between steps." },
];

const BARS = [34, 48, 28, 62, 40, 78, 52, 70];

export default function ProductTour({
  theme = "dark",
  accent = { h: 258, s: 0.6, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const wash = `hsl(${accent.h} ${accent.s * 100}% ${t.dark ? 66 : 46}% / 0.12)`;
  const onInk = t.dark ? "#141414" : "#ffffff";
  const s = STEPS[step];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDone(true);
      if (e.key === "ArrowRight") setStep((n) => Math.min(STEPS.length - 1, n + 1));
      if (e.key === "ArrowLeft") setStep((n) => Math.max(0, n - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const next = () => {
    if (step === STEPS.length - 1) setDone(true);
    else setStep((n) => n + 1);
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
      {t.dark && <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(90% 50% at 50% 110%, ${wash}, transparent 60%)` }} />}
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
            <circle cx="12" cy="12" r="3" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Product tour</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>STEP {done ? STEPS.length : step + 1} OF {STEPS.length}</span>
        </div>

        <div style={{ position: "relative", marginTop: 10, borderRadius: 14, border: `1px solid ${t.line}`, background: t.sunken, minHeight: 196, padding: 10 }}>
          <div style={{ display: "flex", gap: 8 }}>
            <div style={{ width: 22, display: "grid", gap: 8, alignContent: "start", paddingTop: 4, outline: !done && step === 3 ? `1px solid ${t.accent}` : "none", outlineOffset: 3, borderRadius: 6 }}>
              {["search", "inbox", "chart", "gear"].map((name, i) => (
                <span key={name} style={{ width: 14, height: 14, borderRadius: 4, background: i === (step === 3 ? 0 : 2) ? t.accent : t.lineStrong, opacity: i === (step === 3 ? 0 : 2) ? 1 : 0.55 }} />
              ))}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <div
                  style={{
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    height: 28,
                    borderRadius: 8,
                    padding: "0 8px",
                    background: t.bg,
                    border: `1px solid ${!done && step === 0 ? t.accent : t.line}`,
                    boxShadow: !done && step === 0 ? `0 0 0 3px hsl(${accent.h} ${accent.s * 100}% 62% / 0.25)` : "none",
                    color: t.muted,
                    fontSize: 11,
                  }}
                >
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
                  Search
                  <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, border: `1px solid ${t.line}`, borderRadius: 4, padding: "1px 4px" }}>⌘K</span>
                </div>
                <button
                  type="button"
                  style={{
                    border: 0,
                    borderRadius: 8,
                    background: t.accent,
                    color: onInk,
                    font: "inherit",
                    fontSize: 11,
                    fontWeight: 650,
                    padding: "6px 8px",
                    boxShadow: !done && step === 1 ? `0 0 0 3px hsl(${accent.h} ${accent.s * 100}% 62% / 0.35)` : "none",
                    cursor: "default",
                  }}
                >
                  + New
                </button>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, fontSize: 10, color: t.muted }}>
                <span>Revenue</span>
                <b style={{ color: t.ink, fontWeight: 650, fontVariantNumeric: "tabular-nums" }}>$12.4k</b>
              </div>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 72, marginTop: 8, outline: !done && step === 2 ? `1px solid ${t.accent}` : "none", outlineOffset: 4, borderRadius: 6 }}>
                {BARS.map((h, i) => (
                  <span key={i} style={{ flex: 1, height: h, borderRadius: 3, background: t.accent, opacity: i === 5 ? 1 : 0.4, boxShadow: i === 5 ? `0 0 12px hsl(${accent.h} ${accent.s * 100}% 62% / 0.45)` : "none" }} />
                ))}
              </div>
            </div>
          </div>

          {!done && (
            <div
              style={{
                position: "absolute",
                left: step === 1 ? 108 : 34,
                top: step === 2 ? 92 : 52,
                width: 210,
                borderRadius: 12,
                background: t.raised,
                border: `1px solid ${t.lineStrong}`,
                boxShadow: "0 16px 30px -18px rgba(0,0,0,0.85)",
                padding: 10,
              }}
            >
              <div style={{ fontFamily: MONO, fontSize: 8.5, letterSpacing: "0.12em", color: t.muted }}>STEP {step + 1} OF {STEPS.length}</div>
              <div style={{ marginTop: 4, fontSize: 13, fontWeight: 670, letterSpacing: "-0.02em" }}>{s.title}</div>
              <div style={{ marginTop: 3, fontSize: 11, color: t.ink2, lineHeight: 1.4 }}>{s.body}</div>
              <div style={{ marginTop: 2, fontSize: 11, color: t.ink2 }}>{s.hint}</div>
              <div style={{ display: "flex", alignItems: "center", marginTop: 10 }}>
                <span style={{ display: "flex", gap: 4 }}>
                  {STEPS.map((_, i) => (
                    <span key={i} style={{ width: i === step ? 12 : 4, height: 4, borderRadius: 99, background: i === step ? t.accent : t.lineStrong }} />
                  ))}
                </span>
                <button type="button" onClick={() => setDone(true)} style={{ marginLeft: "auto", border: 0, background: "transparent", color: t.muted, font: "inherit", fontSize: 11, cursor: "pointer" }}>Skip</button>
                <button type="button" onClick={next} style={{ marginLeft: 8, border: 0, borderRadius: 8, background: t.accent, color: onInk, font: "inherit", fontSize: 11.5, fontWeight: 670, padding: "5px 10px", cursor: "pointer" }}>
                  {step === STEPS.length - 1 ? "Done" : "Next"} ›
                </button>
              </div>
            </div>
          )}

          {done && (
            <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", background: t.dark ? "rgba(20,20,20,0.72)" : "rgba(255,255,255,0.72)", borderRadius: 14 }}>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 13, fontWeight: 650 }}>Tour complete</div>
                <button type="button" onClick={() => { setDone(false); setStep(0); }} style={{ marginTop: 8, border: 0, borderRadius: 8, background: t.accent, color: onInk, font: "inherit", fontSize: 12, fontWeight: 650, padding: "6px 10px", cursor: "pointer" }}>Replay</button>
              </div>
            </div>
          )}
        </div>

        <div style={{ marginTop: 8, fontSize: 10, color: t.muted }}>Arrow keys move between steps, Esc skips</div>
      </div>
    </div>
  );
}
