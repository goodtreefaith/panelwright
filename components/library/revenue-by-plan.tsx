"use client";

// Revenue by Plan — single file, no dependencies besides React 18+.
// Copy this file into your app as components/revenue-by-plan.tsx and render <RevenueByPlan />.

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

const PLANS = [
  { name: "Enterprise", mrr: 48200, arpa: 1268, opacity: 1 },
  { name: "Business", mrr: 31600, arpa: 148, opacity: 0.72 },
  { name: "Pro", mrr: 18900, arpa: 31, opacity: 0.48 },
  { name: "Starter", mrr: 6200, arpa: 5, opacity: 0.28 },
];

function moneyK(n: number) {
  return `$${(n / 1000).toFixed(1)}k`;
}

function arc(cx: number, cy: number, r: number, a0: number, a1: number) {
  const large = a1 - a0 > Math.PI ? 1 : 0;
  const x0 = cx + Math.cos(a0) * r;
  const y0 = cy + Math.sin(a0) * r;
  const x1 = cx + Math.cos(a1) * r;
  const y1 = cy + Math.sin(a1) * r;
  return `M ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1}`;
}

export default function RevenueByPlan({
  theme = "dark",
  accent = { h: 258, s: 0.61, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [mode, setMode] = useState<"MRR" | "Customers">("MRR");
  const [lock, setLock] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const active = hover ?? lock;

  const customers = PLANS.map((p) => Math.round(p.mrr / (p.arpa || 1)));
  const mrrTotal = PLANS.reduce((a, p) => a + p.mrr, 0);
  const custTotal = customers.reduce((a, b) => a + b, 0);
  const values = mode === "MRR" ? PLANS.map((p) => p.mrr) : customers;
  const total = values.reduce((a, b) => a + b, 0) || 1;

  const size = 168;
  const cx = size / 2;
  const cy = size / 2;
  const r = 58;
  const gap = 0.05;
  let angle = -Math.PI / 2;
  const slices = values.map((v, i) => {
    const sweep = (v / total) * Math.PI * 2;
    const a0 = angle + gap / 2;
    const a1 = angle + sweep - gap / 2;
    const mid = angle + sweep / 2;
    angle += sweep;
    return { a0, a1, mid, i };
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
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
          <path d="M12 2 4 7v10l8 5 8-5V7l-8-5zm0 4.2 4.8 3L12 12.2 7.2 9.2 12 6.2z" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>By plan</span>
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
          {(["MRR", "Customers"] as const).map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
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
              {m}
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", display: "grid", placeItems: "center", marginTop: 6 }}>
        <svg width={size} height={size} role="img" aria-label={`${mode} by plan`}>
          {[r - 16, r + 18].map((ring) => (
            <circle key={ring} cx={cx} cy={cy} r={ring} fill="none" stroke={t.line} strokeDasharray="2 4" />
          ))}
          {slices.map((s) => {
            const pull = active === s.i ? 5 : 0;
            const dx = Math.cos(s.mid) * pull;
            const dy = Math.sin(s.mid) * pull;
            return (
              <path
                key={PLANS[s.i].name}
                d={arc(cx + dx, cy + dy, r, s.a0, s.a1)}
                fill="none"
                stroke={t.accent}
                strokeWidth={active === s.i ? 18 : 15}
                strokeLinecap="butt"
                opacity={PLANS[s.i].opacity}
                style={{ filter: active === s.i ? `drop-shadow(0 0 6px ${t.accent})` : "none", cursor: "pointer" }}
                onMouseEnter={() => setHover(s.i)}
                onMouseLeave={() => setHover(null)}
                onClick={() => setLock(s.i)}
              />
            );
          })}
          <text x={cx} y={cy - 8} textAnchor="middle" fontFamily={MONO} fontSize="8" letterSpacing="0.12em" fill={t.muted}>
            {mode === "MRR" ? "TOTAL MRR" : "CUSTOMERS"}
          </text>
          <text x={cx} y={cy + 16} textAnchor="middle" fontSize="22" fontWeight="600" fill={t.ink} fontFamily={SANS} letterSpacing="-0.03em">
            {mode === "MRR" ? moneyK(mrrTotal) : custTotal.toLocaleString()}
          </text>
        </svg>
      </div>

      <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 8, marginTop: 4 }}>
        {PLANS.map((p, i) => {
          const on = active === i;
          return (
            <button
              key={p.name}
              type="button"
              onClick={() => setLock(i)}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              style={{
                display: "grid",
                gridTemplateColumns: "14px 1fr auto auto",
                gap: 8,
                alignItems: "center",
                border: 0,
                background: on ? t.raised : "transparent",
                borderRadius: 8,
                padding: "4px 6px",
                cursor: "pointer",
                font: "inherit",
                color: t.ink,
                textAlign: "left",
              }}
            >
              <span style={{ width: 8, height: 8, borderRadius: 2, background: t.accent, opacity: p.opacity }} />
              <span style={{ fontSize: 12.5, fontWeight: on ? 650 : 500 }}>{p.name}</span>
              <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted }}>ARPA ${p.arpa.toLocaleString()}</span>
              <span style={{ fontFamily: MONO, fontSize: 12, fontWeight: 650, fontVariantNumeric: "tabular-nums", minWidth: 58, textAlign: "right" }}>
                {mode === "MRR" ? moneyK(p.mrr) : customers[i].toLocaleString()}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
