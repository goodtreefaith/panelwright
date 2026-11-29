"use client";

// What's New — single file, no dependencies besides React 18+.
// Copy this file into your app as components/whats-new.tsx and render <WhatsNew />.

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

const SLIDES = [
  { title: "Live cursors", body: "See teammates move around shared boards in real time." },
  { title: "Threaded comments", body: "Reply on the canvas without opening another panel." },
  { title: "Quieter pings", body: "A release note only when something actually changed." },
];

export default function WhatsNew({
  theme = "dark",
  accent = { h: 344, s: 0.72, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [i, setI] = useState(0);
  const [hide, setHide] = useState(false);
  const [closed, setClosed] = useState(false);
  const onInk = t.dark ? "#141414" : "#ffffff";
  const slide = SLIDES[i];

  if (closed) {
    return (
      <div style={shell(t)}>
        <div style={{ fontSize: 13, fontWeight: 650 }}>Release notes hidden</div>
        <button type="button" onClick={() => setClosed(false)} style={{ marginTop: 8, border: 0, borderRadius: 8, background: t.accent, color: onInk, font: "inherit", fontSize: 12, fontWeight: 650, padding: "6px 10px", cursor: "pointer" }}>Show v2.9</button>
      </div>
    );
  }

  const next = () => {
    if (i === SLIDES.length - 1) setClosed(true);
    else setI((n) => n + 1);
  };

  return (
    <div style={shell(t)}>
      <div style={{ position: "relative", height: 132, borderRadius: 14, overflow: "hidden", background: t.sunken, border: `1px solid ${t.line}` }}>
        <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 70, background: `linear-gradient(180deg, transparent, hsl(${accent.h} ${accent.s * 100}% 55% / 0.45))` }} />
        <div aria-hidden style={{ position: "absolute", left: 10, right: 10, bottom: 10, height: 10, backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 4px)` }} />
        <span style={{ position: "absolute", top: 10, left: 10, borderRadius: 99, border: `1px solid ${t.line}`, background: t.bg, color: t.ink2, fontSize: 10, padding: "2px 7px" }}>v2.9</span>
        <button type="button" aria-label="Close" onClick={() => setClosed(true)} style={{ position: "absolute", top: 8, right: 8, border: 0, background: "transparent", color: t.muted, cursor: "pointer" }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
        {i === 0 && <Cursors color={t.accent} ink={onInk} />}
        {i === 1 && (
          <div style={{ position: "absolute", left: 36, top: 36, borderRadius: 10, background: t.bg, border: `1px solid ${t.line}`, padding: "8px 10px", fontSize: 11 }}>
            <b>Maya</b> <span style={{ color: t.ink2 }}>Looks good — ship it.</span>
          </div>
        )}
        {i === 2 && (
          <div style={{ position: "absolute", left: 28, right: 28, top: 40, display: "flex", alignItems: "center", gap: 8, fontSize: 12 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /></svg>
            Only one ping today
          </div>
        )}
      </div>

      <div style={{ marginTop: 12 }}>
        <span style={{ display: "inline-block", borderRadius: 99, background: t.accentSoft, color: t.accent, fontSize: 10, fontWeight: 700, padding: "2px 7px" }}>New</span>
        <div style={{ marginTop: 6, fontSize: 16, fontWeight: 720, letterSpacing: "-0.02em" }}>{slide.title}</div>
        <p style={{ margin: "4px 0 0", fontSize: 12.5, lineHeight: 1.45, color: t.ink2 }}>{slide.body}</p>
      </div>

      <div style={{ display: "flex", alignItems: "center", marginTop: 12 }}>
        <span style={{ display: "flex", gap: 4, alignItems: "center" }}>
          {SLIDES.map((_, n) => (
            <button key={n} type="button" aria-label={`Slide ${n + 1}`} onClick={() => setI(n)} style={{ width: n === i ? 14 : 5, height: 5, borderRadius: 99, border: 0, padding: 0, background: n === i ? t.accent : t.lineStrong, cursor: "pointer" }} />
          ))}
        </span>
        <button type="button" onClick={next} style={{ marginLeft: "auto", border: 0, borderRadius: 99, background: t.accent, color: onInk, font: "inherit", fontSize: 12.5, fontWeight: 700, padding: "7px 12px", cursor: "pointer" }}>
          {i === SLIDES.length - 1 ? "Done" : "Next"} ›
        </button>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12, paddingTop: 10, borderTop: `1px solid ${t.line}` }}>
        <span style={{ fontSize: 11.5, color: t.ink2 }}>Don&apos;t show release notes automatically</span>
        <button type="button" aria-pressed={hide} aria-label="Don't show release notes automatically" onClick={() => setHide((v) => !v)} style={{ marginLeft: "auto", width: 32, height: 18, borderRadius: 99, border: `1px solid ${hide ? "transparent" : t.lineStrong}`, background: hide ? t.accent : "transparent", padding: 2, cursor: "pointer" }}>
          <span style={{ display: "block", width: 12, height: 12, borderRadius: 99, background: hide ? "#fff" : "transparent", border: hide ? "none" : `1.5px solid ${t.muted}`, transform: hide ? "translateX(14px)" : "none" }} />
        </button>
      </div>
    </div>
  );
}

function shell(t: ReturnType<typeof kit>) {
  return {
    width: 360,
    background: t.bg,
    border: `1px solid ${t.line}`,
    borderRadius: 20,
    padding: 14,
    color: t.ink,
    fontFamily: SANS,
    boxSizing: "border-box" as const,
    boxShadow: t.dark
      ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
      : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
    position: "relative" as const,
    overflow: "hidden" as const,
  };
}

function Cursors({ color, ink }: { color: string; ink: string }) {
  return (
    <>
      <div style={{ position: "absolute", left: 70, top: 28, border: `1.5px solid ${color}`, borderRadius: 8, color, fontSize: 11, fontWeight: 700, padding: "6px 14px" }}>Maya</div>
      <svg width="18" height="18" viewBox="0 0 24 24" style={{ position: "absolute", left: 58, top: 22 }} aria-hidden>
        <path d="M5 3l12 9-5 1-2 6z" fill={color} />
      </svg>
      <div style={{ position: "absolute", right: 28, top: 58, borderRadius: 99, background: color, color: ink, fontSize: 10, fontWeight: 700, padding: "2px 7px" }}>Leo</div>
      <svg width="16" height="16" viewBox="0 0 24 24" style={{ position: "absolute", right: 62, top: 48 }} aria-hidden>
        <path d="M5 3l12 9-5 1-2 6z" fill={color} />
      </svg>
    </>
  );
}
