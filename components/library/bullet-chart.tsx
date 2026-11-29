"use client";

// Bullet Chart — single file, no dependencies besides React 18+.
// Copy this file into your app as components/bullet-chart.tsx and render <BulletChart />.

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

type Row = {
  name: string;
  actual: number;
  target: number;
  last: number;
  fmt: (n: number) => string;
};

const ROWS: Row[] = [
  { name: "Revenue", actual: 412, target: 450, last: 390, fmt: (n) => `${n}k` },
  { name: "New customers", actual: 186, target: 180, last: 200, fmt: (n) => `${n}` },
  { name: "Expansion", actual: 74, target: 90, last: 70, fmt: (n) => `${n}k` },
  { name: "Gross margin", actual: 78, target: 75, last: 80, fmt: (n) => `${n}%` },
  { name: "Support CSAT", actual: 91, target: 94, last: 89, fmt: (n) => `${n}%` },
];

export default function BulletChart({
  theme = "dark",
  accent = { h: 145, s: 0.69, v: 0.84 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [mode, setMode] = useState<"target" | "last">("target");

  const rows = ROWS.map((r) => {
    const cmp = mode === "target" ? r.target : r.last;
    const delta = ((r.actual - cmp) / (cmp || 1)) * 100;
    return { ...r, cmp, delta, beat: r.actual >= cmp };
  });
  const beating = rows.filter((r) => r.beat).length;
  const hero = rows.reduce((b, r) => (r.beat && r.delta > b.delta ? r : b), rows[0]);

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(90% 60% at 50% 110%, ${t.accent}18, transparent 70%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <circle cx="12" cy="12" r="8" />
          <path d="m8.5 12.2 2.3 2.3 4.7-5" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Q4 scorecard</span>
        <div
          style={{
            marginLeft: "auto",
            display: "flex",
            gap: 1,
            padding: 2,
            borderRadius: 7,
            background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)",
            border: `1px solid ${t.line}`,
          }}
        >
          {(["target", "last"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              aria-pressed={mode === m}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 8px",
                font: "inherit",
                fontSize: 9.5,
                cursor: "pointer",
                background: mode === m ? t.raised : "transparent",
                color: mode === m ? t.ink : t.muted,
                boxShadow: mode === m ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {m === "target" ? "Target" : "Last year"}
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", alignItems: "baseline", gap: 6 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em" }}>{beating}</span>
        <span style={{ fontSize: 12.5, color: t.ink2 }}>of 5 beating {mode === "target" ? "target" : "last year"}</span>
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", flexDirection: "column", gap: 10 }}>
        {rows.map((r) => {
          const scale = Math.max(r.actual, r.cmp) * 1.16 || 1;
          const bar = Math.min(100, (r.actual / scale) * 100);
          const tick = Math.min(100, (r.cmp / scale) * 100);
          const glow = r.name === hero?.name && r.beat;
          const pos = r.delta >= 0;
          return (
            <div key={r.name}>
              <div style={{ display: "flex", alignItems: "baseline" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 590 }}>{r.name}</div>
                  <div style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted, marginTop: 1 }}>
                    {r.fmt(r.actual)} / {r.fmt(r.cmp)}
                  </div>
                </div>
                <span style={{ fontFamily: MONO, fontSize: 11, color: pos ? t.ok : t.bad, fontVariantNumeric: "tabular-nums" }}>
                  {pos ? "+" : ""}
                  {r.delta.toFixed(1)}%
                </span>
              </div>
              <div style={{ position: "relative", height: 10, marginTop: 5, borderRadius: 3, overflow: "visible" }}>
                <div style={{ position: "absolute", inset: 0, display: "flex", borderRadius: 3, overflow: "hidden" }}>
                  <div style={{ width: "45%", background: t.dark ? "#2a2a2a" : "#ececeb" }} />
                  <div style={{ width: "30%", background: t.dark ? "#3a3a3a" : "#dededd" }} />
                  <div style={{ width: "25%", background: t.dark ? "#4a4a4a" : "#d0d0ce" }} />
                </div>
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 2,
                    height: 6,
                    width: `${bar}%`,
                    borderRadius: 2,
                    background: r.beat
                      ? t.accent
                      : t.dark
                        ? "linear-gradient(90deg, rgba(255,255,255,0.28), rgba(255,255,255,0.62))"
                        : "linear-gradient(90deg, rgba(0,0,0,0.25), rgba(0,0,0,0.45))",
                    boxShadow: glow ? t.accentGlow : "none",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: `calc(${tick}% - 1px)`,
                    top: -2,
                    width: 2,
                    height: 14,
                    borderRadius: 1,
                    background: t.ink,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ position: "relative", display: "flex", gap: 12, alignItems: "center", marginTop: 14, fontSize: 10, color: t.muted }}>
        <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <span style={{ width: 8, height: 4, borderRadius: 1, background: t.accent }} /> Actual
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <span style={{ width: 2, height: 10, background: t.ink }} /> {mode === "target" ? "Target" : "Last year"}
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 3 }}>
          <span style={{ width: 7, height: 7, borderRadius: 1, background: t.dark ? "#2a2a2a" : "#ececeb" }} />
          <span style={{ width: 7, height: 7, borderRadius: 1, background: t.dark ? "#3a3a3a" : "#dededd" }} />
          <span style={{ width: 7, height: 7, borderRadius: 1, background: t.dark ? "#4a4a4a" : "#d0d0ce" }} />
          Poor · OK · Good
        </span>
      </div>
    </div>
  );
}
