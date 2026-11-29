"use client";

// Year in Review — single file, no dependencies besides React 18+.
// Copy this file into your app as components/year-in-review.tsx and render <YearInReview />.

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

function shade(a: Accent, l: number, s = a.s * 100) {
  return `hsl(${a.h} ${s}% ${l}%)`;
}

const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

const INK = "#17140c";
const SLIDES = 6;

export default function YearInReview({
  theme = "dark",
  accent = { h: 37, s: 0.85, v: 0.99 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [i, setI] = useState(0);
  const next = () => setI((n) => Math.min(SLIDES - 1, n + 1));
  const back = () => setI((n) => Math.max(0, n - 1));

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 12,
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
      <button
        onClick={next}
        disabled={i === SLIDES - 1}
        aria-label="Next story"
        style={{
          display: "block",
          width: "100%",
          border: 0,
          padding: 0,
          cursor: i === SLIDES - 1 ? "default" : "pointer",
          borderRadius: 16,
          textAlign: "center",
          color: INK,
          font: "inherit",
          minHeight: 420,
          background: `linear-gradient(180deg, ${shade(accent, 70)} 0%, ${shade(accent, 58)} 55%, ${shade(accent, 50)} 100%)`,
        }}
      >
        <span style={{ display: "flex", alignItems: "center", gap: 8, padding: "14px 14px 0" }}>
          <span style={{ width: 14, height: 14, borderRadius: "50%", background: INK, display: "inline-grid", placeItems: "center" }}>
            <span style={{ width: 5, height: 5, borderRadius: "50%", background: shade(accent, 62) }} />
          </span>
          <span style={{ fontSize: 12, fontWeight: 650 }}>Oversight Wrapped</span>
          <span style={{ marginLeft: "auto", display: "inline-flex", gap: 3 }}>
            {Array.from({ length: SLIDES }, (_, n) => (
              <span key={n} style={{ width: 16, height: 3, borderRadius: 2, background: n <= i ? INK : "rgba(23,20,12,0.18)" }} />
            ))}
          </span>
        </span>

        <span style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 340, padding: "24px 18px 8px" }}>
          <Slide n={i} />
        </span>

        <span style={{ display: "block", padding: "0 0 18px", fontSize: 12, color: "rgba(23,20,12,0.55)" }}>
          {i === SLIDES - 1 ? "That's the year" : "Tap to continue"}
        </span>
      </button>

      <div style={{ display: "flex", alignItems: "center", padding: "10px 6px 4px" }}>
        <button
          onClick={back}
          disabled={i === 0}
          style={{
            border: 0,
            background: "transparent",
            color: i === 0 ? t.muted : t.ink2,
            font: "inherit",
            fontSize: 12.5,
            cursor: i === 0 ? "default" : "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
          }}
        >
          <Caret dir="left" />
          Back
        </button>
        <span style={{ margin: "0 auto", fontFamily: MONO, fontSize: 11, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          {i + 1} / {SLIDES}
        </span>
        <button
          onClick={next}
          disabled={i === SLIDES - 1}
          style={{
            border: 0,
            background: "transparent",
            color: i === SLIDES - 1 ? t.muted : t.accent,
            font: "inherit",
            fontSize: 12.5,
            fontWeight: 700,
            cursor: i === SLIDES - 1 ? "default" : "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
          }}
        >
          Next
          <Caret dir="right" />
        </button>
      </div>
    </div>
  );
}

function Slide({ n }: { n: number }) {
  if (n === 0) {
    return (
      <>
        <span style={{ fontFamily: MONO, fontSize: 11, letterSpacing: "0.22em", color: "rgba(23,20,12,0.62)" }}>YOUR</span>
        <span style={{ display: "block", marginTop: 8, fontSize: 76, fontWeight: 750, letterSpacing: "-0.05em", lineHeight: 0.9 }}>2026</span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, marginTop: 12, fontSize: 16, fontWeight: 600 }}>
          on Oversight, wrapped
          <svg width="14" height="14" viewBox="0 0 24 24" fill={INK} aria-hidden>
            <path d="M12 2l1.6 6.2L20 10l-6.4 1.8L12 18l-1.6-6.2L4 10l6.4-1.8L12 2z" />
          </svg>
        </span>
      </>
    );
  }
  if (n === 1) {
    return (
      <>
        <span style={{ fontFamily: MONO, fontSize: 11, letterSpacing: "0.18em" }}>YOU SENT</span>
        <span style={{ display: "block", marginTop: 8, fontSize: 68, fontWeight: 750, letterSpacing: "-0.045em", lineHeight: 0.9 }}>1,284</span>
        <span style={{ display: "block", marginTop: 10, fontSize: 16, fontWeight: 600 }}>messages</span>
        <span style={{ display: "block", marginTop: 8, fontSize: 13, color: "rgba(23,20,12,0.62)" }}>Most of them in #launch-crew</span>
      </>
    );
  }
  if (n === 2) {
    return (
      <>
        <span style={{ fontFamily: MONO, fontSize: 11, letterSpacing: "0.18em" }}>YOU SHOWED UP</span>
        <span style={{ display: "block", marginTop: 8, fontSize: 72, fontWeight: 750, letterSpacing: "-0.05em", lineHeight: 0.9 }}>86</span>
        <span style={{ display: "block", marginTop: 10, fontSize: 16, fontWeight: 600 }}>days on Oversight</span>
        <span style={{ display: "block", marginTop: 8, fontSize: 13, color: "rgba(23,20,12,0.62)" }}>October was the busiest</span>
      </>
    );
  }
  if (n === 3) {
    return (
      <>
        <span style={{ fontFamily: MONO, fontSize: 11, letterSpacing: "0.18em" }}>MOSTLY WITH</span>
        <span style={{ display: "block", marginTop: 14, fontSize: 36, fontWeight: 750, letterSpacing: "-0.03em" }}>Maya Chen</span>
        <span style={{ display: "block", marginTop: 10, fontSize: 16, fontWeight: 600 }}>42 threads together</span>
      </>
    );
  }
  if (n === 4) {
    return (
      <>
        <span style={{ fontFamily: MONO, fontSize: 11, letterSpacing: "0.18em" }}>A QUIET RECORD</span>
        <span style={{ display: "block", marginTop: 8, fontSize: 72, fontWeight: 750, letterSpacing: "-0.05em", lineHeight: 0.9 }}>9</span>
        <span style={{ display: "block", marginTop: 10, fontSize: 16, fontWeight: 600 }}>day streak in March</span>
      </>
    );
  }
  return (
    <>
      <span style={{ fontFamily: MONO, fontSize: 11, letterSpacing: "0.18em" }}>SEE YOU IN</span>
      <span style={{ display: "block", marginTop: 8, fontSize: 68, fontWeight: 750, letterSpacing: "-0.05em", lineHeight: 0.9 }}>2027</span>
      <span style={{ display: "block", marginTop: 10, fontSize: 16, fontWeight: 600 }}>Same time next year</span>
    </>
  );
}

function Caret({ dir }: { dir: "left" | "right" }) {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
      {dir === "left" ? <path d="M6.5 2 3 5l3.5 3" /> : <path d="M3.5 2 7 5l-3.5 3" />}
    </svg>
  );
}
