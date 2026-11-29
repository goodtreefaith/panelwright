"use client";

// Achievement Toast — single file, no dependencies besides React 18+.
// Copy this file into your app as components/achievement-toast.tsx and render <AchievementToast />.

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
const R = 9;
const CIRC = 2 * Math.PI * R;

function Ico({ c, size = 14, children }: { c: string; size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ flex: "none" }}>
      {children}
    </svg>
  );
}

export default function AchievementToast({
  theme = "dark",
  accent = { h: 259, s: 0.62, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [left, setLeft] = useState(5);
  const [gone, setGone] = useState(false);
  const [gen, setGen] = useState(0);
  const [shared, setShared] = useState(false);
  const wash = `hsl(${accent.h} ${accent.s * 100}% 62% / 0.2)`;

  useEffect(() => {
    if (gone || left <= 0) return;
    const id = window.setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [gone, left, gen]);

  useEffect(() => {
    if (left <= 0 && !gone) setGone(true);
  }, [left, gone]);

  const restore = () => {
    setShared(false);
    setLeft(5);
    setGone(false);
    setGen((g) => g + 1);
  };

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
      {t.dark && <div aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(80% 50% at 50% 115%, ${wash}, transparent 70%)` }} />}
      <div style={{ position: "relative" }}>
        {gone ? (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 12.5, color: t.ink2 }}>Achievement hidden</span>
            <button onClick={restore} style={{ marginLeft: "auto", border: 0, background: "transparent", color: t.accent, font: "inherit", fontSize: 12, fontWeight: 650, cursor: "pointer" }}>
              Show again
            </button>
          </div>
        ) : (
          <>
            <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: t.accentSoft, display: "grid", placeItems: "center", boxShadow: t.accentGlow, flex: "none", border: `1px solid ${t.lineStrong}` }}>
                <Ico c={t.accent} size={18}>
                  <path d="M5 15c-1.4 1.2-2 4.5-2 4.5s3.3-.5 4.6-1.8" />
                  <path d="M9 15.5 6.5 13 9.2 7.2C11 4.4 15.6 3.2 19.5 3.2c0 3.8-.8 8.4-3.6 10.4L10.2 16z" />
                  <circle cx="14.5" cy="8.5" r="1.2" fill={t.accent} stroke="none" />
                </Ico>
              </div>
              <div style={{ minWidth: 0, flex: 1, paddingTop: 1 }}>
                <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.accent, textTransform: "uppercase" }}>Achievement unlocked</div>
                <div style={{ marginTop: 2, fontSize: 15, fontWeight: 680, letterSpacing: "-0.02em" }}>Ship It!</div>
                <div style={{ fontSize: 12, color: t.ink2 }}>First production deploy</div>
              </div>
              <button
                onClick={() => setGone(true)}
                aria-label="Dismiss achievement"
                style={{ width: 28, height: 28, border: 0, background: "transparent", padding: 0, cursor: "pointer", position: "relative", flex: "none" }}
              >
                <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
                  <circle cx="14" cy="14" r={R} fill="none" stroke={t.lineStrong} strokeWidth="1.6" />
                  <circle
                    cx="14"
                    cy="14"
                    r={R}
                    fill="none"
                    stroke={t.accent}
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeDasharray={`${CIRC} ${CIRC}`}
                    strokeDashoffset={CIRC * (1 - left / 5)}
                    transform="rotate(-90 14 14)"
                  />
                </svg>
                <span style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
                  <Ico c={t.ink2} size={11}><path d="M6 6l12 12M18 6 6 18" /></Ico>
                </span>
              </button>
            </div>

            <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 14 }}>
              <span style={{ fontSize: 28, fontWeight: 650, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>+250</span>
              <span style={{ fontSize: 13, fontWeight: 650, color: t.ink2 }}>XP</span>
              <span style={{ marginLeft: "auto", fontSize: 12, color: t.ink2 }}>Level 7</span>
            </div>
            <div style={{ marginTop: 8, height: 6, borderRadius: 99, background: t.raised, overflow: "hidden" }}>
              <div style={{ width: "80%", height: "100%", borderRadius: 99, background: t.accent, boxShadow: t.accentGlow }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 11, color: t.muted }}>
              <span>400 XP to level 8</span>
              <span style={{ fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>1,600 / 2,000</span>
            </div>

            <button
              onClick={() => setShared(true)}
              style={{
                marginTop: 14,
                width: "100%",
                height: 40,
                border: 0,
                borderRadius: 999,
                background: t.accent,
                color: "#fff",
                font: "inherit",
                fontSize: 13,
                fontWeight: 650,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                boxShadow: t.accentGlow,
              }}
            >
              <Ico c="#fff" size={14}>
                <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7" />
                <path d="M12 16V4" />
                <path d="m8 8 4-4 4 4" />
              </Ico>
              {shared ? "Shared to #wins" : "Share to #wins"}
            </button>
            <div style={{ marginTop: 8, textAlign: "center", fontSize: 11, color: t.muted }}>Hides in {Math.max(0, left)} s</div>
          </>
        )}
      </div>
    </div>
  );
}
