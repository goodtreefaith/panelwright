"use client";

// Cost Breakdown — single file, no dependencies besides React 18+.
// Copy this file into your app as components/cost-breakdown.tsx and render <CostBreakdown />.

import { useState, type CSSProperties } from "react";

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

const MODEL = [
  { name: "nova-large", usd: 1480, o: 1 },
  { name: "nova-mid", usd: 920, o: 0.62 },
  { name: "embeddings", usd: 310, o: 0.38 },
  { name: "nova-mini", usd: 140, o: 0.22 },
];
const FEATURE = [
  { name: "chat", usd: 1620, o: 1 },
  { name: "agents", usd: 640, o: 0.62 },
  { name: "embeddings", usd: 310, o: 0.38 },
  { name: "batch", usd: 280, o: 0.22 },
];

function money(n: number) {
  return `$${n.toLocaleString("en-US")}`;
}

export default function CostBreakdown({
  theme = "dark",
  accent = { h: 192, s: 0.79, v: 0.94 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [by, setBy] = useState<"Model" | "Feature">("Model");
  const [budget, setBudget] = useState(5500);
  const rows = by === "Model" ? MODEL : FEATURE;
  const spent = rows.reduce((a, r) => a + r.usd, 0);
  const pace = Math.round((spent / 19) * 30);
  const spare = budget - pace;
  const usedPct = Math.round((spent / (budget || 1)) * 100);
  const total = spent || 1;
  const r = 38;
  const c = 2 * Math.PI * r;
  let offset = 0;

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% 110%, ${t.accent}16, transparent 55%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 10h18" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>AI spend · Nov</span>
        <span style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 4, fontSize: 10.5, color: spare >= 0 ? t.ok : t.bad, border: `1px solid ${t.line}`, borderRadius: 999, padding: "3px 8px" }}>
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
            <path d="M5 12.5 10 17l9-10" />
          </svg>
          {spare >= 0 ? "On track" : "Over pace"}
        </span>
      </div>

      <div style={{ position: "relative", marginTop: 10, display: "flex", alignItems: "baseline", gap: 6 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{money(spent)}</span>
        <span style={{ fontSize: 12, color: t.ink2 }}>of {money(budget)}</span>
      </div>

      <div style={{ position: "relative", marginTop: 8, display: "grid", gridTemplateColumns: "108px 1fr", gap: 8, alignItems: "center" }}>
        <svg width="108" height="108" viewBox="0 0 108 108" role="img" aria-label={`${rows.length} slices`}>
          <circle cx="54" cy="54" r={r} fill="none" stroke={t.raised} strokeWidth="12" />
          {rows.map((row) => {
            const len = (row.usd / total) * c;
            const dash = `${len} ${c - len}`;
            const el = (
              <circle
                key={row.name}
                cx="54"
                cy="54"
                r={r}
                fill="none"
                stroke={t.accent}
                strokeWidth="12"
                strokeDasharray={dash}
                strokeDashoffset={-offset}
                strokeLinecap="butt"
                transform="rotate(-90 54 54)"
                opacity={row.o}
                style={{ filter: row.o === 1 ? `drop-shadow(0 0 6px ${t.accent}88)` : undefined }}
              />
            );
            offset += len;
            return el;
          })}
          <text x="54" y="52" textAnchor="middle" fill={t.ink} fontSize="18" fontWeight="650" fontFamily={SANS}>{rows.length}</text>
          <text x="54" y="66" textAnchor="middle" fill={t.muted} fontSize="9" fontFamily={SANS}>{by === "Model" ? "models" : "features"}</text>
        </svg>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {rows.map((row) => (
            <div key={row.name} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12 }}>
              <span style={{ width: 7, height: 7, borderRadius: 99, background: t.accent, opacity: row.o }} />
              <span style={{ color: t.ink2 }}>{row.name}</span>
              <span style={{ marginLeft: "auto", fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{money(row.usd)}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 8, display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ display: "flex", gap: 1, padding: 2, borderRadius: 7, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
          {(["Model", "Feature"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setBy(m)}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 8px",
                font: "inherit",
                fontSize: 10,
                cursor: "pointer",
                background: by === m ? t.raised : "transparent",
                color: by === m ? t.ink : t.muted,
                boxShadow: by === m ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {m}
            </button>
          ))}
        </div>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6, background: t.raised, border: `1px solid ${t.line}`, borderRadius: 8, padding: "3px 6px" }}>
          <button type="button" aria-label="Lower budget" onClick={() => setBudget((b) => Math.max(1000, b - 500))} style={step(t)}>–</button>
          <span style={{ fontSize: 10, color: t.muted }}>budget</span>
          <span style={{ fontFamily: MONO, fontSize: 11 }}>{money(budget)}</span>
          <button type="button" aria-label="Raise budget" onClick={() => setBudget((b) => b + 500)} style={step(t)}>+</button>
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>MONTH-END AT THIS PACE</span>
          <span style={{ fontFamily: MONO, fontSize: 12, fontWeight: 650 }}>{money(pace)}</span>
        </div>
        <div style={{ position: "relative", marginTop: 6, height: 8, borderRadius: 4, background: t.raised }}>
          <div style={{ width: `${Math.min(100, (pace / (budget || 1)) * 100)}%`, height: "100%", borderRadius: 4, background: t.accent, boxShadow: t.accentGlow }} />
          <div aria-hidden style={{ position: "absolute", inset: 0, backgroundImage: `repeating-linear-gradient(90deg, transparent 0 7px, ${t.bg} 7px 8px)`, opacity: 0.25, pointerEvents: "none" }} />
        </div>
        <div style={{ marginTop: 6, display: "flex", justifyContent: "space-between", fontSize: 10.5, color: t.muted }}>
          <span>{usedPct}% used · day 19 of 30</span>
          <span style={{ color: spare >= 0 ? t.ink2 : t.bad }}>{money(Math.abs(spare))} {spare >= 0 ? "to spare" : "over"}</span>
        </div>
      </div>
    </div>
  );
}

function step(t: ReturnType<typeof kit>): CSSProperties {
  return {
    width: 18,
    height: 18,
    border: 0,
    borderRadius: 4,
    background: "transparent",
    color: t.ink,
    cursor: "pointer",
    font: "inherit",
  };
}
