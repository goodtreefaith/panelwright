"use client";

// KPI Tiles — single file, no dependencies besides React 18+.
// Copy this file into your app as components/kpi-tiles.tsx and render <KpiTiles />.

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

type Tile = { label: string; value: string; delta: number; good: boolean; series: number[] };

const WEEK: Tile[] = [
  { label: "Revenue", value: "$22.8k", delta: 11.4, good: true, series: [12, 14, 13, 15, 14, 16, 15, 18, 17, 19, 21, 22] },
  { label: "Active users", value: "9.9k", delta: 1.9, good: true, series: [8.2, 8.4, 8.1, 8.6, 8.8, 8.5, 9.0, 8.7, 9.2, 9.4, 9.6, 9.9] },
  { label: "Conversion", value: "3.46%", delta: -3.4, good: false, series: [3.8, 3.9, 3.7, 3.8, 3.6, 3.7, 3.5, 3.6, 3.4, 3.5, 3.3, 3.46] },
  { label: "Churn", value: "2.08%", delta: 2.7, good: false, series: [1.7, 1.8, 1.6, 1.9, 1.8, 2.0, 1.9, 2.1, 2.0, 2.2, 2.05, 2.08] },
];

const MONTH: Tile[] = [
  { label: "Revenue", value: "$86.4k", delta: 6.2, good: true, series: [70, 72, 74, 71, 76, 78, 80, 79, 82, 84, 85, 86] },
  { label: "Active users", value: "11.2k", delta: -0.8, good: false, series: [12, 11.8, 11.9, 11.6, 11.7, 11.4, 11.5, 11.3, 11.4, 11.2, 11.3, 11.2] },
  { label: "Conversion", value: "3.51%", delta: 0.4, good: true, series: [3.2, 3.3, 3.25, 3.4, 3.35, 3.42, 3.38, 3.46, 3.44, 3.5, 3.48, 3.51] },
  { label: "Churn", value: "2.21%", delta: -1.1, good: true, series: [2.5, 2.48, 2.4, 2.42, 2.36, 2.3, 2.34, 2.28, 2.26, 2.24, 2.22, 2.21] },
];

function Spark({ series, color }: { series: number[]; color: string }) {
  const min = Math.min(...series);
  const max = Math.max(...series);
  const pts = series.map((v, i) => {
    const x = (i / (series.length - 1 || 1)) * 120;
    const y = 28 - ((v - min) / (max - min || 1)) * 22;
    return { x, y };
  });
  const d = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const last = pts[pts.length - 1];
  return (
    <svg width="100%" height="32" viewBox="0 0 120 32" preserveAspectRatio="none" aria-hidden>
      <path d={d} fill="none" stroke={color} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={last.x} cy={last.y} r="2.4" fill={color} />
    </svg>
  );
}

export default function KpiTiles({
  theme = "dark",
  accent = { h: 259, s: 0.52, v: 0.92 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [range, setRange] = useState<"wow" | "mom">("wow");
  const tiles = range === "wow" ? WEEK : MONTH;

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 15,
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
            background: `radial-gradient(120% 60% at 50% -20%, ${t.accent}14, transparent 55%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
            <rect x="3" y="3" width="7" height="7" rx="1.2" />
            <rect x="14" y="3" width="7" height="7" rx="1.2" />
            <rect x="3" y="14" width="7" height="7" rx="1.2" />
            <rect x="14" y="14" width="7" height="7" rx="1.2" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Overview</span>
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
            {(["wow", "mom"] as const).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={range === key}
                onClick={() => setRange(key)}
                style={{
                  border: 0,
                  borderRadius: 5,
                  padding: "3px 8px",
                  font: "inherit",
                  fontSize: 9.5,
                  cursor: "pointer",
                  background: range === key ? t.raised : "transparent",
                  color: range === key ? t.ink : t.muted,
                  boxShadow: range === key ? `0 1px 0 ${t.lineStrong}` : "none",
                  textTransform: "uppercase",
                }}
              >
                {key}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 12 }}>
          {tiles.map((tile) => (
            <div key={tile.label} style={{ background: t.sunken, border: `1px solid ${t.line}`, borderRadius: 12, padding: "10px 10px 8px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 4 }}>
                <span style={{ fontSize: 11, color: t.ink2 }}>{tile.label}</span>
                <span style={{ fontFamily: MONO, fontSize: 10, color: tile.good ? t.ok : t.bad, fontVariantNumeric: "tabular-nums" }}>
                  {tile.delta >= 0 ? "↑" : "↓"} {Math.abs(tile.delta).toFixed(1)}%
                </span>
              </div>
              <div style={{ marginTop: 4, fontSize: 22, fontWeight: 640, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
                {tile.value}
              </div>
              <div style={{ marginTop: 6 }}>
                <Spark series={tile.series} color={t.accent} />
              </div>
              <div style={{ fontFamily: MONO, fontSize: 8, letterSpacing: "0.12em", color: t.muted }}>TODAY</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
