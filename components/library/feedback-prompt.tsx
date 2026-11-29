"use client";

// Feedback Prompt — single file, no dependencies besides React 18+.
// Copy this file into your app as components/feedback-prompt.tsx and render <FeedbackPrompt />.

import { useEffect, useState, type ReactNode } from "react";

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
const LABELS = ["Rough", "Not great", "Okay", "Good", "Great"];

function Ico({ c, size = 14, children }: { c: string; size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ flex: "none" }}>
      {children}
    </svg>
  );
}

function Face({ kind, c }: { kind: number; c: string }) {
  const mouth = [
    "M8 16.5c1.2-1.8 2.5-2.4 4-2.4s2.8.6 4 2.4",
    "M8.5 16c1.3-1.2 5.7-1.2 7 0",
    "M9 15.2h6",
    "M8.5 14.2c1.3 1.5 5.7 1.5 7 0",
    "M8 13.8c1.5 2.2 6.5 2.2 8 0",
  ][kind];
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" aria-hidden>
      {kind === 0 && <path d="M7 8.2 10 9.6M17 8.2 14 9.6" />}
      <circle cx="9" cy="11" r="0.9" fill={c} stroke="none" />
      <circle cx="15" cy="11" r="0.9" fill={c} stroke="none" />
      <path d={mouth} />
    </svg>
  );
}

export default function FeedbackPrompt({
  theme = "dark",
  accent = { h: 342, s: 0.69, v: 0.98 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [left, setLeft] = useState(5);
  const [pick, setPick] = useState<number | null>(null);
  const [gen, setGen] = useState(0);
  const wash = `hsl(${accent.h} ${accent.s * 100}% 60% / 0.18)`;
  const live = pick == null && left > 0;

  useEffect(() => {
    if (!live) return;
    const id = window.setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [live, left, gen]);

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
          ? "inset 0 1px 0 rgba(255,255,255,0.05), 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "inset 0 1px 0 rgba(255,255,255,0.9), 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {t.dark && <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(80% 46% at 50% 118%, ${wash}, transparent 70%)` }} />}
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Ico c={t.accent} size={15}><path d="M5 16.5A7 7 0 1 1 8.2 18L5 20v-3.5z" /></Ico>
          <span style={{ fontSize: 13.5, fontWeight: 700 }}>Feedback</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>
            {pick != null ? "SENT" : left > 0 ? `${left} SECOND${left === 1 ? "" : "S"}` : "CLOSED"}
          </span>
        </div>
        <div style={{ marginTop: 14, fontSize: 16, fontWeight: 700, letterSpacing: "-0.02em" }}>How was your onboarding?</div>
        <div style={{ marginTop: 4, fontSize: 12.5, color: t.ink2 }}>
          {pick == null ? (left > 0 ? "Pick a face" : "Timed out") : `${LABELS[pick]}. Thanks, that helps.`}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8, marginTop: 14 }}>
          {LABELS.map((label, i) => {
            const on = pick === i;
            return (
              <button
                key={label}
                aria-label={label}
                disabled={left <= 0 && pick == null}
                onClick={() => setPick(i)}
                style={{
                  height: 48,
                  borderRadius: 12,
                  border: `1px solid ${on ? t.accent : t.line}`,
                  background: on ? t.accentSoft : t.raised,
                  cursor: left <= 0 && pick == null ? "default" : "pointer",
                  display: "grid",
                  placeItems: "center",
                  opacity: left <= 0 && pick == null ? 0.4 : 1,
                  boxShadow: on ? t.accentGlow : "none",
                }}
              >
                <Face kind={i} c={on ? t.accent : t.ink2} />
              </button>
            );
          })}
        </div>
        {pick == null && left <= 0 && (
          <button
            onClick={() => { setLeft(5); setGen((g) => g + 1); }}
            style={{ marginTop: 10, border: 0, background: "transparent", color: t.accent, font: "inherit", fontSize: 12, fontWeight: 650, cursor: "pointer", padding: 0 }}
          >
            Ask again
          </button>
        )}
      </div>
    </div>
  );
}
