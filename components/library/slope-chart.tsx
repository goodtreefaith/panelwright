"use client";

// Slope Chart — single file, no dependencies besides React 18+.
// Copy this file into your app as components/slope-chart.tsx and render <SlopeChart />.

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

const ITEMS = [
  { name: "Dashboards", q3: 62, q4: 71 },
  { name: "Exports", q3: 55, q4: 41 },
  { name: "Alerts", q3: 48, q4: 66 },
  { name: "Mobile", q3: 44, q4: 29 },
  { name: "Integrations", q3: 37, q4: 39 },
  { name: "AI summary", q3: 18, q4: 52 },
];

const ROW = 24;

function order(key: "q3" | "q4") {
  return [...ITEMS].sort((a, b) => b[key] - a[key]);
}

function rankMap(key: "q3" | "q4") {
  const map: Record<string, number> = {};
  order(key).forEach((item, i) => { map[item.name] = i + 1; });
  return map;
}

export default function SlopeChart({
  theme = "dark",
  accent = { h: 15, s: 0.56, v: 0.91 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [mode, setMode] = useState<"value" | "rank">("value");
  const left = order("q3");
  const right = order("q4");
  const r3 = rankMap("q3");
  const r4 = rankMap("q4");
  const yLeft: Record<string, number> = {};
  const yRight: Record<string, number> = {};
  left.forEach((item, i) => { yLeft[item.name] = i * ROW + ROW / 2; });
  right.forEach((item, i) => { yRight[item.name] = i * ROW + ROW / 2; });

  const mover = ITEMS.reduce((best, item) => {
    const score = mode === "value" ? Math.abs(item.q4 - item.q3) : Math.abs(r3[item.name] - r4[item.name]);
    const bestScore = mode === "value" ? Math.abs(best.q4 - best.q3) : Math.abs(r3[best.name] - r4[best.name]);
    return score > bestScore ? item : best;
  }, ITEMS[0]);
  const move = mode === "value" ? mover.q4 - mover.q3 : r3[mover.name] - r4[mover.name];

  const rising = ITEMS.filter((item) => item.q4 > item.q3).length;
  const falling = ITEMS.filter((item) => item.q4 < item.q3).length;
  const rankRising = ITEMS.filter((item) => r4[item.name] < r3[item.name]).length;
  const rankFalling = ITEMS.filter((item) => r4[item.name] > r3[item.name]).length;

  const h = ITEMS.length * ROW;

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.ok} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M4 16l6-6 4 4 6-7" />
          <path d="M15 7h5v5" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Feature usage</span>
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
          {(["value", "rank"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setMode(k)}
              aria-pressed={mode === k}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 8px",
                font: "inherit",
                fontSize: 9.5,
                cursor: "pointer",
                textTransform: "capitalize",
                background: mode === k ? t.raised : "transparent",
                color: mode === k ? t.ink : t.muted,
                boxShadow: mode === k ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {k === "value" ? "Value" : "Rank"}
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", alignItems: "baseline", gap: 8 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          {move >= 0 ? "+" : ""}{move}
        </span>
        <span style={{ fontSize: 12.5, color: t.ink2 }}>{mover.name}, biggest move</span>
      </div>

      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 108px 1fr", marginTop: 12, alignItems: "start" }}>
        <div>
          {left.map((item) => {
            const up = item.q4 >= item.q3;
            return (
              <div key={item.name} style={{ height: ROW, display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 6, fontSize: 11 }}>
                <span style={{ color: t.ink2 }}>{item.name}</span>
                <span style={{ fontFamily: MONO, color: up ? t.ok : t.warn, fontVariantNumeric: "tabular-nums", width: 18, textAlign: "right" }}>
                  {mode === "value" ? item.q3 : r3[item.name]}
                </span>
              </div>
            );
          })}
        </div>
        <svg width="108" height={h} style={{ display: "block", overflow: "visible" }} role="img" aria-label="Slope from Q3 to Q4">
          <line x1={8} x2={8} y1={4} y2={h - 2} stroke={t.line} strokeDasharray="1.5 3" />
          <line x1={100} x2={100} y1={4} y2={h - 2} stroke={t.line} strokeDasharray="1.5 3" />
          {ITEMS.map((item) => {
            const up = item.q4 >= item.q3;
            const hero = item.name === mover.name;
            const color = up ? t.ok : t.warn;
            return (
              <g key={item.name}>
                <line
                  x1={8}
                  y1={yLeft[item.name]}
                  x2={100}
                  y2={yRight[item.name]}
                  stroke={color}
                  strokeWidth={hero ? 2 : 1.4}
                  opacity={hero ? 1 : 0.72}
                  style={{ filter: hero ? `drop-shadow(0 0 5px ${color}aa)` : undefined }}
                />
                <circle cx={8} cy={yLeft[item.name]} r="3" fill={color} />
                <circle cx={100} cy={yRight[item.name]} r={hero ? 3.6 : 3} fill={color} />
              </g>
            );
          })}
        </svg>
        <div>
          {right.map((item) => {
            const up = item.q4 >= item.q3;
            return (
              <div key={item.name} style={{ height: ROW, display: "flex", alignItems: "center", gap: 6, fontSize: 11 }}>
                <span style={{ fontFamily: MONO, color: up ? t.ok : t.warn, fontVariantNumeric: "tabular-nums", width: 18 }}>
                  {mode === "value" ? item.q4 : r4[item.name]}
                </span>
                <span style={{ color: t.ink }}>{item.name}</span>
              </div>
            );
          })}
        </div>
        <div />
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 9, color: t.muted, marginTop: 2 }}>
          <span>Q3</span>
          <span>Q4</span>
        </div>
        <div />
      </div>

      <div
        style={{
          position: "relative",
          marginTop: 12,
          padding: "8px 10px",
          borderRadius: 8,
          background: t.sunken,
          border: `1px solid ${t.line}`,
          display: "flex",
          gap: 14,
          fontSize: 12,
        }}
      >
        <span style={{ color: t.ok, fontWeight: 600 }}>{mode === "value" ? rising : rankRising} rising</span>
        <span style={{ color: t.warn, fontWeight: 600 }}>{mode === "value" ? falling : rankFalling} falling</span>
      </div>
    </div>
  );
}
