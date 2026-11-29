"use client";

// Lollipop Chart — single file, no dependencies besides React 18+.
// Copy this file into your app as components/lollipop-chart.tsx and render <LollipopChart />.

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

const CITIES: { name: string; score: number }[] = [
  { name: "Lisbon", score: 94 },
  { name: "Berlin", score: 81 },
  { name: "Austin", score: 77 },
  { name: "Tokyo", score: 72 },
  { name: "Toronto", score: 66 },
  { name: "Seoul", score: 61 },
  { name: "Mexico City", score: 58 },
  { name: "Denver", score: 52 },
  { name: "Chicago", score: 44 },
  { name: "Mumbai", score: 35 },
];

const AVG = Math.round(CITIES.reduce((s, c) => s + c.score, 0) / CITIES.length);

export default function LollipopChart({
  theme = "dark",
  accent = { h: 342, s: 0.72, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [high, setHigh] = useState(true);
  const [all, setAll] = useState(false);

  const sorted = [...CITIES].sort((a, b) => (high ? b.score - a.score : a.score - b.score));
  const rows = all ? sorted : sorted.slice(0, 6);
  const top = sorted[0];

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(80% 40% at 50% 100%, ${t.accent}20, transparent 70%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
          <path d="M12 3l1.6 4.2L18 8.2l-3.2 2.6.9 4.4L12 13.2 8.3 15.2l.9-4.4L6 8.2l4.4-1z" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Office satisfaction</span>
        <button
          onClick={() => setHigh((h) => !h)}
          style={{
            marginLeft: "auto",
            display: "flex",
            alignItems: "center",
            gap: 4,
            border: `1px solid ${t.line}`,
            background: t.dark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)",
            color: t.ink2,
            borderRadius: 20,
            padding: "3px 8px",
            font: "inherit",
            fontSize: 10.5,
            cursor: "pointer",
          }}
        >
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d={high ? "M6 14l6-6 6 6" : "M6 10l6 6 6-6"} />
          </svg>
          {high ? "Highest" : "Lowest"}
        </button>
      </div>

      <div style={{ position: "relative", marginTop: 10, display: "flex", alignItems: "baseline", gap: 6 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em" }}>{AVG}</span>
        <span style={{ fontSize: 12, color: t.ink2 }}>average score · {CITIES.length} items</span>
      </div>

      <div style={{ position: "relative", marginTop: 8 }}>
        <div style={{ position: "relative", marginLeft: 78, height: 14 }}>
          <span style={{ position: "absolute", left: `${AVG}%`, transform: "translateX(-50%)", fontFamily: MONO, fontSize: 8, color: t.muted }}>
            AVG {AVG}
          </span>
        </div>
        {rows.map((row) => {
          const above = row.score >= AVG;
          const hero = row.name === (high ? top?.name : sorted[sorted.length - 1]?.name) && above;
          return (
            <div key={row.name} style={{ display: "grid", gridTemplateColumns: "78px 1fr 28px", alignItems: "center", height: 26 }}>
              <span style={{ fontSize: 12, color: t.ink2 }}>{row.name}</span>
              <div style={{ position: "relative", height: 16 }}>
                <div
                  aria-hidden
                  style={{
                    position: "absolute",
                    inset: "6px 0",
                    backgroundImage: `repeating-linear-gradient(90deg, ${t.line} 0 1px, transparent 1px 8px)`,
                  }}
                />
                <div style={{ position: "absolute", left: `${AVG}%`, top: 0, bottom: 0, width: 1, borderLeft: `1px dashed ${t.lineStrong}` }} />
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 7,
                    height: 2,
                    width: `${row.score}%`,
                    background: above ? t.accent : t.ink2,
                    opacity: above ? 0.85 : 0.45,
                  }}
                />
                <span
                  style={{
                    position: "absolute",
                    left: `calc(${row.score}% - 5px)`,
                    top: 3,
                    width: 10,
                    height: 10,
                    borderRadius: 5,
                    background: above ? t.accent : t.muted,
                    boxShadow: hero ? t.accentGlow : "none",
                  }}
                />
              </div>
              <span style={{ fontFamily: MONO, fontSize: 12, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{row.score}</span>
            </div>
          );
        })}
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", marginTop: 8 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 10, color: t.muted }}>
          <span style={{ width: 7, height: 7, borderRadius: 4, background: t.accent }} />
          at or above average
        </span>
        <button
          onClick={() => setAll((v) => !v)}
          style={{
            marginLeft: "auto",
            border: `1px solid ${t.line}`,
            background: "transparent",
            color: t.ink2,
            borderRadius: 8,
            padding: "3px 8px",
            font: "inherit",
            fontSize: 10.5,
            cursor: "pointer",
          }}
        >
          {all ? "Top 6" : `All ${CITIES.length}`} ▾
        </button>
      </div>
    </div>
  );
}
