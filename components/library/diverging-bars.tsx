"use client";

// Diverging Bars — single file, no dependencies besides React 18+.
// Copy this file into your app as components/diverging-bars.tsx and render <DivergingBars />.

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

type Row = { label: string; sd: number; d: number; n: number; a: number; sa: number };

const ROWS: Row[] = [
  { label: "Easy to set up", sd: 4, d: 8, n: 14, a: 38, sa: 36 },
  { label: "Looks great", sd: 2, d: 4, n: 10, a: 36, sa: 48 },
  { label: "Docs are clear", sd: 10, d: 16, n: 28, a: 26, sa: 20 },
  { label: "Good value", sd: 8, d: 14, n: 24, a: 30, sa: 24 },
  { label: "Fast support", sd: 18, d: 20, n: 26, a: 22, sa: 14 },
];

function netOf(r: Row) {
  return r.a + r.sa - (r.sd + r.d);
}

export default function DivergingBars({
  theme = "dark",
  accent = { h: 343, s: 0.72, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [sortNet, setSortNet] = useState(false);
  const [aside, setAside] = useState(false);

  const tone = (shift: number, l: number) => `hsl(${(accent.h + shift + 360) % 360} ${accent.s * 100}% ${l}%)`;
  const rows = [...ROWS].sort((a, b) => (sortNet ? netOf(b) - netOf(a) : 0));
  const avg = Math.round(ROWS.reduce((s, r) => s + netOf(r), 0) / ROWS.length);
  const maxSa = Math.max(...ROWS.map((r) => r.sa));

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
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(90% 50% at 50% 110%, ${t.accent}20, transparent 65%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <circle cx="12" cy="8" r="3" />
          <path d="M6 19c1.2-3 3.2-4.5 6-4.5S16.8 16 18 19" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Customer survey</span>
      </div>

      <div style={{ position: "relative", marginTop: 10, display: "flex", alignItems: "baseline", gap: 6 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em" }}>{avg >= 0 ? "+" : ""}{avg}</span>
        <span style={{ fontSize: 12.5, color: t.ink2 }}>average net score</span>
      </div>

      <div style={{ position: "relative", display: "flex", gap: 6, marginTop: 10 }}>
        <button
          onClick={() => setSortNet((v) => !v)}
          aria-pressed={sortNet}
          style={{
            border: `1px solid ${sortNet ? t.accent : t.line}`,
            background: sortNet ? t.accentSoft : "transparent",
            color: sortNet ? t.ink : t.muted,
            borderRadius: 20,
            padding: "3px 9px",
            font: "inherit",
            fontSize: 10.5,
            cursor: "pointer",
          }}
        >
          Sort by net
        </button>
        <button
          onClick={() => setAside((v) => !v)}
          aria-pressed={aside}
          style={{
            border: `1px solid ${aside ? t.accent : t.line}`,
            background: aside ? t.accentSoft : "transparent",
            color: aside ? t.ink : t.muted,
            borderRadius: 20,
            padding: "3px 9px",
            font: "inherit",
            fontSize: 10.5,
            cursor: "pointer",
          }}
        >
          Neutral aside
        </button>
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
        {rows.map((r) => {
          const net = netOf(r);
          const left = r.sd + r.d + (aside ? 0 : r.n / 2);
          const right = r.sa + r.a + (aside ? 0 : r.n / 2);
          const segs = aside
            ? [
                { k: "sd", w: r.sd, color: tone(38, t.dark ? 42 : 40), side: "l" as const },
                { k: "d", w: r.d, color: tone(16, t.dark ? 48 : 44), side: "l" as const },
                { k: "a", w: r.a, color: tone(0, t.dark ? 52 : 48), side: "r" as const },
                { k: "sa", w: r.sa, color: t.accent, side: "r" as const },
              ]
            : [
                { k: "sd", w: r.sd, color: tone(38, t.dark ? 42 : 40), side: "l" as const },
                { k: "d", w: r.d, color: tone(16, t.dark ? 48 : 44), side: "l" as const },
                { k: "n", w: r.n, color: t.dark ? "#3a3a3a" : "#d8d8d6", side: "c" as const },
                { k: "a", w: r.a, color: tone(0, t.dark ? 52 : 48), side: "r" as const },
                { k: "sa", w: r.sa, color: t.accent, side: "r" as const },
              ];
          const scale = 78;
          return (
            <div key={r.label} style={{ display: "grid", gridTemplateColumns: "92px 1fr 36px", gap: 6, alignItems: "center" }}>
              <span style={{ fontSize: 11, color: t.ink2 }}>{r.label}</span>
              <div style={{ position: "relative", height: 14 }}>
                <div style={{ position: "absolute", left: "50%", top: -1, bottom: -1, width: 1, background: t.lineStrong }} />
                <div style={{ position: "absolute", left: 0, width: "50%", top: 2, height: 10, display: "flex", justifyContent: "flex-end" }}>
                  {segs.filter((s) => s.side === "l" || s.side === "c").map((s) => (
                    <div
                      key={s.k}
                      style={{
                        width: `${((s.side === "c" ? s.w / 2 : s.w) / scale) * 100}%`,
                        background: s.color,
                        height: "100%",
                      }}
                    />
                  ))}
                </div>
                <div style={{ position: "absolute", right: 0, width: "50%", top: 2, height: 10, display: "flex" }}>
                  {segs.filter((s) => s.side === "r" || s.side === "c").map((s) => (
                    <div
                      key={s.k}
                      style={{
                        width: `${((s.side === "c" ? s.w / 2 : s.w) / scale) * 100}%`,
                        background: s.color,
                        height: "100%",
                        boxShadow: s.k === "sa" && s.w === maxSa ? t.accentGlow : "none",
                      }}
                    />
                  ))}
                </div>
                {aside && (
                  <div
                    style={{
                      position: "absolute",
                      right: -2,
                      top: 2,
                      height: 10,
                      width: `${(r.n / scale) * 28}%`,
                      background: t.dark ? "#4a4a4a" : "#d0d0ce",
                      transform: "translateX(100%)",
                    }}
                  />
                )}
              </div>
              <span style={{ fontFamily: MONO, fontSize: 11, textAlign: "right", color: net >= 0 ? t.ok : t.bad, fontVariantNumeric: "tabular-nums" }}>
                {net >= 0 ? "+" : ""}
                {net}
              </span>
            </div>
          );
        })}
      </div>

      <div style={{ position: "relative", marginTop: 12, textAlign: "center", fontFamily: MONO, fontSize: 8, letterSpacing: "0.08em", color: t.muted }}>
        NET = AGREE − DISAGREE
      </div>
      <div style={{ position: "relative", display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", marginTop: 8, fontSize: 9, color: t.ink2 }}>
        {[
          ["Strongly disagree", tone(38, t.dark ? 42 : 40)],
          ["Disagree", tone(16, t.dark ? 48 : 44)],
          ["Neutral", t.dark ? "#4a4a4a" : "#c8c8c6"],
          ["Agree", tone(0, t.dark ? 52 : 48)],
          ["Strongly agree", t.accent],
        ].map(([label, color]) => (
          <span key={label} style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span style={{ width: 7, height: 7, borderRadius: 1, background: color }} />
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
