"use client";

// Dumbbell Chart — single file, no dependencies besides React 18+.
// Copy this file into your app as components/dumbbell-chart.tsx and render <DumbbellChart />.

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

type Row = { name: string; a: number; b: number; lower?: boolean };

const ROWS: Row[] = [
  { name: "Activation", a: 41, b: 58 },
  { name: "Feature adoption", a: 33, b: 47 },
  { name: "Week-1 retention", a: 52, b: 61 },
  { name: "Trial to paid", a: 18, b: 23 },
  { name: "Support CSAT", a: 86, b: 81 },
  { name: "Monthly churn", a: 7, b: 4, lower: true },
];

const SORTS = ["Change", "Latest", "Name"] as const;
type Sort = (typeof SORTS)[number];

function rawDelta(r: Row) {
  return r.b - r.a;
}
function goodDelta(r: Row) {
  const d = rawDelta(r);
  return r.lower ? -d : d;
}

export default function DumbbellChart({
  theme = "dark",
  accent = { h: 258, s: 0.61, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [sort, setSort] = useState<Sort>("Change");
  const [hover, setHover] = useState<string | null>(null);

  const improved = ROWS.filter((r) => goodDelta(r) > 0).length;
  const rows = [...ROWS].sort((a, b) => {
    if (sort === "Name") return a.name.localeCompare(b.name);
    if (sort === "Latest") return b.b - a.b;
    const ad = Math.abs(rawDelta(a));
    const bd = Math.abs(rawDelta(b));
    if (bd !== ad) return bd - ad;
    return rawDelta(b) - rawDelta(a);
  });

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(90% 40% at 50% 110%, ${t.accent}18, transparent 70%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="12" r="3" />
          <path d="M9 12h6" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Product health</span>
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
          {SORTS.map((s) => (
            <button
              key={s}
              onClick={() => setSort(s)}
              aria-pressed={sort === s}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 7px",
                font: "inherit",
                fontSize: 9.5,
                cursor: "pointer",
                background: sort === s ? t.raised : "transparent",
                color: sort === s ? t.ink : t.muted,
                boxShadow: sort === s ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 10, display: "flex", alignItems: "baseline", gap: 6 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em" }}>{improved}</span>
        <span style={{ fontSize: 12.5, color: t.ink2 }}>of {ROWS.length} improved since 2025</span>
      </div>
      <div style={{ position: "relative", display: "flex", gap: 12, marginTop: 6, fontSize: 10, color: t.muted }}>
        <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <span style={{ width: 8, height: 8, borderRadius: 4, border: `1.5px solid ${t.ink2}` }} /> 2025
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <span style={{ width: 8, height: 8, borderRadius: 4, background: t.accent }} /> 2026
        </span>
      </div>

      <div style={{ position: "relative", marginTop: 8 }} onMouseLeave={() => setHover(null)}>
        {rows.map((r) => {
          const d = rawDelta(r);
          const good = goodDelta(r);
          const hero = r.name === "Activation";
          const on = hover === null || hover === r.name;
          return (
            <div key={r.name} onMouseEnter={() => setHover(r.name)} style={{ padding: "7px 0", opacity: on ? 1 : 0.4 }}>
              <div style={{ display: "flex", alignItems: "baseline" }}>
                <span style={{ fontSize: 12, fontWeight: 550 }}>{r.name}</span>
                <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.muted }}>
                  {r.a}% → {r.b}%
                </span>
                <span style={{ width: 36, textAlign: "right", fontFamily: MONO, fontSize: 11, color: good >= 0 ? t.ok : t.bad }}>
                  {d >= 0 ? "+" : ""}
                  {d}
                </span>
              </div>
              <div style={{ position: "relative", height: 16, marginTop: 4 }}>
                <div
                  aria-hidden
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 52,
                    top: 7,
                    height: 4,
                    backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 7px)`,
                  }}
                />
                <div style={{ position: "absolute", left: 0, right: 52, top: 6, height: 6 }}>
                  <div
                    style={{
                      position: "absolute",
                      left: `${Math.min(r.a, r.b)}%`,
                      width: `${Math.abs(r.b - r.a)}%`,
                      top: 2,
                      height: 2,
                      background: t.accent,
                      opacity: 0.55,
                    }}
                  />
                  <span
                    style={{
                      position: "absolute",
                      left: `calc(${r.a}% - 5px)`,
                      top: -2,
                      width: 10,
                      height: 10,
                      borderRadius: 5,
                      border: `1.5px solid ${t.ink2}`,
                      background: t.bg,
                      boxSizing: "border-box",
                    }}
                  />
                  <span
                    style={{
                      position: "absolute",
                      left: `calc(${r.b}% - 5px)`,
                      top: -2,
                      width: 10,
                      height: 10,
                      borderRadius: 5,
                      background: t.accent,
                      boxShadow: hero ? t.accentGlow : "none",
                    }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 8, color: t.muted, paddingRight: 52 }}>
        {["0%", "25%", "50%", "75%", "100%"].map((l) => (
          <span key={l}>{l}</span>
        ))}
      </div>
    </div>
  );
}
