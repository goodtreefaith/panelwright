"use client";

// Stacked Area — single file, no dependencies besides React 18+.
// Copy this file into your app as components/stacked-area.tsx and render <StackedArea />.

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

const MONTHS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
const SERIES = [
  { name: "Enterprise", values: [62, 64, 66, 68, 71, 74, 77, 80, 84, 88, 91, 94] },
  { name: "Team", values: [40, 41, 43, 44, 46, 48, 49, 51, 52, 54, 55, 57] },
  { name: "Pro", values: [28, 28, 29, 30, 31, 32, 32, 33, 34, 35, 35, 36] },
  { name: "Starter", values: [22, 21, 20, 20, 19, 19, 19, 18, 18, 18, 18, 18] },
];

const W = 328;
const H = 132;
const PL = 4;
const PR = 4;
const PT = 8;
const PB = 4;

function smooth(pts: { x: number; y: number }[]) {
  if (pts.length === 0) return "";
  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }
  return d;
}

export default function StackedArea({
  theme = "dark",
  accent = { h: 146, s: 0.76, v: 0.87 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100) => `hsl(${accent.h} ${s}% ${l}%)`;
  const [mode, setMode] = useState<"stacked" | "share">("stacked");
  const n = MONTHS.length;
  const totals = MONTHS.map((_, i) => SERIES.reduce((s, row) => s + row.values[i], 0));
  const dec = totals[n - 1];
  const max = mode === "share" ? 1 : Math.max(...totals) || 1;
  const lights = [66, 48, 36, 26];

  const xAt = (i: number) => PL + (i / (n - 1 || 1)) * (W - PL - PR);
  const yAt = (v: number) => PT + (1 - v / max) * (H - PT - PB);

  const bands = SERIES.map((row, layer) => {
    const lower = MONTHS.map((_, i) => {
      const below = SERIES.slice(0, layer).reduce((s, r) => s + r.values[i], 0);
      const tot = totals[i] || 1;
      return mode === "share" ? below / tot : below;
    });
    const upper = MONTHS.map((_, i) => {
      const upto = SERIES.slice(0, layer + 1).reduce((s, r) => s + r.values[i], 0);
      const tot = totals[i] || 1;
      return mode === "share" ? upto / tot : upto;
    });
    const top = upper.map((v, i) => ({ x: xAt(i), y: yAt(v) }));
    const bot = lower.map((v, i) => ({ x: xAt(i), y: yAt(v) })).reverse();
    return { name: row.name, d: `${smooth(top)} L ${bot.map((p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(" L ")} Z`, edge: smooth(top), value: row.values[n - 1] };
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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M3 17c3-1 5-1.5 8-4s5-3 10-6" />
          <path d="M3 17c3-.6 5-.8 8-2.2s5-1 10-1.6" />
          <path d="M3 17h18" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Revenue by plan</span>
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
          {(["stacked", "share"] as const).map((k) => (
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
                background: mode === k ? t.raised : "transparent",
                color: mode === k ? t.ink : t.muted,
                boxShadow: mode === k ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {k === "stacked" ? "Stacked" : "100%"}
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 10, display: "flex", alignItems: "baseline", gap: 8 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>${dec}k</span>
        <span style={{ fontSize: 12.5, color: t.ink2 }}>MRR · Dec</span>
      </div>

      <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ display: "block", marginTop: 8 }} role="img" aria-label={`Stacked revenue by plan, ${mode}`}>
        {bands.map((b, i) => (
          <g key={b.name}>
            <path d={b.d} fill={i === 0 ? t.accent : A(t.dark ? lights[i] : 88 - i * 10)} opacity={i === 0 ? 1 : 0.95} style={{ filter: i === 0 ? `drop-shadow(0 0 10px ${t.accent}66)` : undefined }} />
            <path d={b.edge} fill="none" stroke={t.dark ? "rgba(0,0,0,0.35)" : "rgba(255,255,255,0.7)"} strokeWidth="1" />
          </g>
        ))}
      </svg>
      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 9, color: t.muted, marginTop: 4 }}>
        {MONTHS.map((m, i) => (
          <span key={`${m}-${i}`} style={{ color: i === n - 1 ? t.ink : t.muted }}>{m}</span>
        ))}
      </div>

      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 6, marginTop: 12 }}>
        {bands.map((b, i) => (
          <div key={b.name} style={{ background: t.sunken, border: `1px solid ${t.line}`, borderRadius: 10, padding: "7px 8px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 9.5, color: t.ink2 }}>
              <span style={{ width: 6, height: 6, borderRadius: 2, background: i === 0 ? t.accent : A(t.dark ? lights[i] : 70), boxShadow: i === 0 ? t.accentGlow : "none" }} />
              {b.name}
            </div>
            <div style={{ marginTop: 3, fontSize: 14, fontWeight: 650, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums" }}>${b.value}k</div>
          </div>
        ))}
      </div>
    </div>
  );
}
