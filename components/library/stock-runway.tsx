"use client";

// Stock Runway — single file, no dependencies besides React 18+.
// Copy this file into your app as components/stock-runway.tsx and render <StockRunway />.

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

const PRODUCTS = [
  { sku: "TR-42", name: "Trail Runner", base: 640, daily: 38, reorderAt: 300, lead: 12 },
  { sku: "CT-07", name: "Canvas Tote", base: 900, daily: 30, reorderAt: 250, lead: 10 },
  { sku: "SB-18", name: "Steel Bottle", base: 180, daily: 20, reorderAt: 200, lead: 14 },
] as const;

type Sku = (typeof PRODUCTS)[number]["sku"];
const AS_OF = Date.UTC(2026, 10, 27);
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function dateLabel(days: number) {
  const d = new Date(AS_OF + Math.round(days) * 86400000);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

export default function StockRunway({
  theme = "dark",
  accent = { h: 40, s: 0.85, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [sku, setSku] = useState<Sku>("TR-42");
  const [stock, setStock] = useState<Record<Sku, number>>({ "TR-42": 640, "CT-07": 900, "SB-18": 180 });
  const [demand, setDemand] = useState<Record<Sku, number>>({ "TR-42": 0, "CT-07": 0, "SB-18": 0 });

  const product = PRODUCTS.find((p) => p.sku === sku) ?? PRODUCTS[0];
  const onHand = stock[product.sku];
  const demandPct = demand[product.sku];
  const daily = product.daily * (1 + demandPct / 100);
  const cover = onHand / (daily || 1);
  const days = Math.max(0, Math.round(cover));
  const qty = Math.max(1, Math.round(daily * 30));
  const urgent = (onHand - product.reorderAt) / (daily || 1) < product.lead;
  const horizon = 45;
  const w = 328;
  const h = 96;
  const yMax = Math.max(onHand, product.reorderAt, 1);
  const xOf = (day: number) => (Math.min(day, horizon) / horizon) * w;
  const yOf = (units: number) => 10 + (1 - units / yMax) * (h - 22);
  const endDay = Math.min(cover, horizon);
  const endUnits = cover <= horizon ? 0 : Math.max(0, onHand - daily * horizon);
  const x1 = xOf(endDay);
  const y0 = yOf(onHand);
  const y1 = yOf(endUnits);
  const area = `M0,${y0.toFixed(1)} L${x1.toFixed(1)},${y1.toFixed(1)} L${x1.toFixed(1)},${h - 8} L0,${h - 8} Z`;

  function setDemandFrom(clientX: number, rect: DOMRect) {
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / (rect.width || 1)));
    const next = Math.round((ratio * 80 - 40) / 1);
    setDemand((cur) => ({ ...cur, [product.sku]: Math.max(-40, Math.min(40, next)) }));
  }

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
          <path d="M3 8l9-4 9 4-9 4-9-4z" />
          <path d="M3 12l9 4 9-4M3 16l9 4 9-4" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Stock runway</span>
        <span style={{ marginLeft: "auto", padding: "3px 8px", borderRadius: 99, border: `1px solid ${urgent ? t.warn : t.ok}`, color: urgent ? t.warn : t.ok, fontSize: 10.5, fontWeight: 650 }}>
          {urgent ? "Reorder now" : "Covered"}
        </span>
      </div>

      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, marginTop: 12 }}>
        {PRODUCTS.map((p) => {
          const rate = p.daily * (1 + demand[p.sku] / 100);
          const d = Math.round(stock[p.sku] / (rate || 1));
          const late = (stock[p.sku] - p.reorderAt) / (rate || 1) < p.lead;
          const color = d < 10 ? t.bad : late ? t.warn : t.ok;
          const on = p.sku === sku;
          return (
            <button
              key={p.sku}
              type="button"
              onClick={() => setSku(p.sku)}
              style={{
                textAlign: "left",
                border: `1px solid ${on ? t.accent : t.line}`,
                borderRadius: 10,
                background: on ? t.accentSoft : t.sunken,
                color: t.ink,
                font: "inherit",
                padding: "7px 8px",
                cursor: "pointer",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 4, fontFamily: MONO, fontSize: 9, color: t.muted }}>
                {p.sku}
                <span style={{ marginLeft: "auto", width: 6, height: 6, borderRadius: 99, background: color }} />
              </div>
              <div style={{ marginTop: 3, fontSize: 11, fontWeight: 650 }}>{p.name}</div>
              <div style={{ fontSize: 10.5, color: t.ink2 }}>{d} days</div>
            </button>
          );
        })}
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 6, marginTop: 14 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em" }}>{days}</span>
        <span style={{ fontSize: 13, color: t.ink2 }}>days of cover</span>
      </div>
      <div style={{ position: "relative", marginTop: 2, fontSize: 11.5, color: t.muted }}>
        {Math.round(onHand).toLocaleString()} in stock · {Math.round(daily)} a day · runs out {dateLabel(cover)}
      </div>

      <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ display: "block", marginTop: 8, position: "relative" }} role="img" aria-label={`${product.name} stock forecast`}>
        <rect x="0" y="8" width={xOf(product.lead)} height={h - 20} fill={t.accent} opacity="0.08" />
        <text x="4" y="18" fontFamily={MONO} fontSize="8" fill={t.muted}>LEAD {product.lead}D</text>
        <path d={area} fill={t.accent} opacity="0.2" />
        <line x1="0" x2={w} y1={yOf(product.reorderAt)} y2={yOf(product.reorderAt)} stroke={t.ink2} strokeDasharray="3 3" />
        <text x={w - 4} y={yOf(product.reorderAt) - 4} textAnchor="end" fontFamily={MONO} fontSize="8" fill={t.muted}>
          REORDER AT {product.reorderAt}
        </text>
        <line x1="0" x2={x1} y1={y0} y2={y1} stroke={t.accent} strokeWidth="2" />
        {cover <= horizon + 1 && (
          <>
            <circle cx={x1} cy={y1} r="4" fill={t.bad} />
            <text x={Math.min(w - 46, x1 + 6)} y={y1 - 6} fontFamily={MONO} fontSize="8" fill={t.bad}>
              Out {dateLabel(cover)}
            </text>
          </>
        )}
      </svg>
      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 9, color: t.muted }}>
        <span>TODAY</span>
        <span>+15D</span>
        <span>+30D</span>
        <span>+45D</span>
      </div>

      <div style={{ position: "relative", marginTop: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: t.ink2 }}>
          <span>Demand</span>
          <span style={{ fontFamily: MONO }}>{demandPct > 0 ? "+" : ""}{demandPct}%</span>
        </div>
        <div
          style={{ position: "relative", height: 16, marginTop: 4, cursor: "pointer", touchAction: "none" }}
          onPointerDown={(e) => {
            (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
            setDemandFrom(e.clientX, (e.currentTarget as HTMLDivElement).getBoundingClientRect());
          }}
          onPointerMove={(e) => {
            if (!(e.currentTarget as HTMLDivElement).hasPointerCapture(e.pointerId)) return;
            setDemandFrom(e.clientX, (e.currentTarget as HTMLDivElement).getBoundingClientRect());
          }}
        >
          <div style={{ position: "absolute", left: 0, right: 0, top: 7, height: 3, borderRadius: 2, background: t.raised, backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 6px)` }} />
          <div style={{ position: "absolute", top: 2, width: 12, height: 12, borderRadius: 99, background: t.ink, left: `${((demandPct + 40) / 80) * 100}%`, marginLeft: -6, boxShadow: "0 1px 3px rgba(0,0,0,0.4)" }} />
        </div>
      </div>

      <button
        type="button"
        onClick={() => setStock((cur) => ({ ...cur, [product.sku]: cur[product.sku] + qty }))}
        style={{
          position: "relative",
          marginTop: 8,
          width: "100%",
          border: 0,
          borderRadius: 8,
          padding: "10px 12px",
          background: t.accent,
          color: "#101010",
          font: "inherit",
          fontSize: 13,
          fontWeight: 650,
          cursor: "pointer",
          boxShadow: t.accentGlow,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
        }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#101010" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M3 7h11v8H3zM14 10h4l3 3v2h-7" />
          <circle cx="7" cy="18" r="1.6" />
          <circle cx="17" cy="18" r="1.6" />
        </svg>
        Reorder {qty.toLocaleString()} units
      </button>
    </div>
  );
}
