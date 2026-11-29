"use client";

// Leaderboard 3D — single file, no dependencies besides React 18+.
// Copy this file into your app as components/leaderboard-3d.tsx and render <Leaderboard3D />.

import { useMemo, useState } from "react";

type Accent = { h: number; s: number; v: number };

function kit(theme: "light" | "dark", a: Accent) {
  const A = (l: number, s = a.s * 100) => `hsl(${a.h} ${s}% ${l}%)`;
  const dark = theme === "dark";
  return {
    dark,
    A,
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

type Period = "week" | "month" | "all";
type Person = { name: string; ini: string; pts: Record<Period, number>; you?: boolean };

const PEOPLE: Person[] = [
  { name: "Leo", ini: "LP", pts: { week: 3120, month: 12480, all: 48210 } },
  { name: "Maya", ini: "MC", pts: { week: 2840, month: 11920, all: 51380 } },
  { name: "Noor", ini: "NH", pts: { week: 2210, month: 9840, all: 39760 } },
  { name: "Sam Rivera", ini: "SR", pts: { week: 1980, month: 8210, all: 33440 } },
  { name: "You", ini: "Y", pts: { week: 1720, month: 7360, all: 28910 }, you: true },
  { name: "Ivy Okafor", ini: "IO", pts: { week: 1540, month: 6900, all: 26120 } },
];

const PERIODS: { k: Period; label: string }[] = [
  { k: "week", label: "Week" },
  { k: "month", label: "Month" },
  { k: "all", label: "All time" },
];

export default function Leaderboard3D({
  theme = "dark",
  accent = { h: 258, s: 0.62, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = t.A;
  const [period, setPeriod] = useState<Period>("week");

  const ranked = useMemo(
    () => [...PEOPLE].sort((a, b) => b.pts[period] - a.pts[period]),
    [period],
  );
  const youIdx = ranked.findIndex((p) => p.you);
  const above = ranked[youIdx - 1];
  const behind = above ? above.pts[period] - ranked[youIdx].pts[period] : 0;
  const maxPts = ranked[0].pts[period] || 1;
  const podium = [ranked[1], ranked[0], ranked[2]];
  const heights = [62, 86, 46];
  const places = [2, 1, 3];

  const avatar = (p: Person, size: number, ring: boolean) => (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: p.you ? t.accent : A(t.dark ? 58 : 50, 52),
        color: t.dark ? "#0a0a0a" : "#fff",
        display: "grid",
        placeItems: "center",
        fontSize: size * 0.34,
        fontWeight: 650,
        boxSizing: "border-box",
        boxShadow: ring ? `0 0 0 2px ${t.bg}, 0 0 0 3.5px ${t.accent}` : "none",
        flexShrink: 0,
      }}
    >
      {p.ini}
    </div>
  );

  return (
    <div
      style={{
        width: 352,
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
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(120% 80% at 50% -20%, ${A(66)}14, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      {/* header */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M8 4h8v6a4 4 0 0 1-8 0V4z" />
          <path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4" />
          <path d="M12 14v4M8.5 20h7" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Top creators</span>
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
          {PERIODS.map((p) => (
            <button
              key={p.k}
              onClick={() => setPeriod(p.k)}
              aria-pressed={period === p.k}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 7px",
                font: "inherit",
                fontSize: 9.5,
                cursor: "pointer",
                background: period === p.k ? t.raised : "transparent",
                color: period === p.k ? t.ink : t.muted,
                boxShadow: period === p.k ? `0 1px 0 ${t.lineStrong}` : "none",
                transition: "background .14s ease, color .14s ease",
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* rank readout */}
      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 14, position: "relative" }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", fontFamily: MONO }}>
          #{youIdx + 1}
        </span>
        <span style={{ fontSize: 10.5, color: t.ink2, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
          {ranked[youIdx].pts[period].toLocaleString()} pts
          {above ? ` · ${behind.toLocaleString()} behind ${above.name.split(" ")[0]}` : " · leading"}
        </span>
      </div>

      {/* podium */}
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 6, marginTop: 8, position: "relative" }}>
        {podium.map((p, i) => {
          const place = places[i];
          const first = place === 1;
          return (
            <div key={p.name} style={{ flex: first ? 1.2 : 1, display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ position: "relative", marginBottom: 4 }}>
                {first && (
                  <svg width="14" height="11" viewBox="0 0 24 18" style={{ position: "absolute", top: -12, left: "50%", marginLeft: -7 }} fill={t.accent} aria-hidden>
                    <path d="M2 16L0 4l6 5 6-8 6 8 6-5-2 12z" />
                  </svg>
                )}
                {avatar(p, first ? 40 : 32, true)}
              </div>
              <div style={{ fontSize: 10, fontWeight: 600 }}>{p.name}</div>
              <div style={{ fontSize: 8.5, color: t.muted, fontFamily: MONO, fontVariantNumeric: "tabular-nums", marginBottom: 5 }}>
                {p.pts[period].toLocaleString()}
              </div>
              <div
                style={{
                  width: "100%",
                  height: heights[i],
                  borderRadius: "4px 4px 2px 2px",
                  background: first
                    ? `linear-gradient(180deg, ${A(t.dark ? 52 : 56)} 0%, ${A(t.dark ? 30 : 70)} 100%)`
                    : `linear-gradient(180deg, ${A(t.dark ? 38 : 66)} 0%, ${A(t.dark ? 22 : 82)} 100%)`,
                  boxShadow: first ? `${t.accentGlow}, inset 0 5px 0 rgba(255,255,255,0.14)` : "inset 0 5px 0 rgba(255,255,255,0.10)",
                  display: "grid",
                  placeItems: "center",
                  fontSize: first ? 20 : 16,
                  fontWeight: 600,
                  color: first ? (t.dark ? "#0a0a0a" : "#fff") : t.ink,
                  fontFamily: MONO,
                }}
              >
                {place}
              </div>
            </div>
          );
        })}
      </div>

      {/* ruler */}
      <div
        aria-hidden
        style={{
          height: 5,
          marginTop: 2,
          background: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 4px)`,
          maskImage: "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)",
          WebkitMaskImage: "linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent)",
        }}
      />

      {/* rows */}
      <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 3, position: "relative" }}>
        {ranked.slice(3).map((p, i) => {
          const pct = (p.pts[period] / maxPts) * 100;
          return (
            <div
              key={p.name}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "6px 8px",
                borderRadius: 10,
                background: p.you ? t.accentSoft : "transparent",
                border: `1px solid ${p.you ? A(t.dark ? 40 : 76) : "transparent"}`,
              }}
            >
              <span style={{ width: 10, fontSize: 9.5, fontFamily: MONO, color: p.you ? t.accent : t.muted, fontVariantNumeric: "tabular-nums" }}>
                {i + 4}
              </span>
              {avatar(p, 24, false)}
              <span style={{ fontSize: 11, fontWeight: 590, flex: 1 }}>{p.name}</span>
              <div style={{ width: 54, height: 3, borderRadius: 2, background: t.dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.07)" }}>
                <div
                  style={{
                    width: `${pct}%`,
                    height: "100%",
                    borderRadius: 2,
                    background: p.you ? t.accent : t.dark ? "rgba(255,255,255,0.28)" : "rgba(0,0,0,0.25)",
                    boxShadow: p.you ? `0 0 8px ${A(62)}88` : "none",
                    transition: "width .25s ease",
                  }}
                />
              </div>
              <span style={{ width: 38, textAlign: "right", fontSize: 10.5, fontWeight: 600, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
                {p.pts[period].toLocaleString()}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
