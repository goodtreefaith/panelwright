"use client";

// Price Sensitivity — single file, no dependencies besides React 18+.
// Copy this file into your app as components/price-sensitivity.tsx and render <PriceSensitivity />.

import { useState } from "react";

const THEME = {
  light: {
    bg: "#ffffff", panel: "#f2f5f6", ink: "#0d1417", ink2: "#39474d",
    muted: "#5f6d73", line: "#dbe2e5", accent: "#0a6c86", ok: "#1b7f4c",
    warn: "#9a6200", bad: "#b8322a",
  },
  dark: {
    bg: "#111517", panel: "#182023", ink: "#ecf1f3", ink2: "#b6c3c8",
    muted: "#869399", line: "#263136", accent: "#56c3dc", ok: "#4fcf95",
    warn: "#e3ae4c", bad: "#f07a6c",
  },
};

const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

// Constant-elasticity-style demand: customers per month at a given price.
const P_MIN = 10;
const P_MAX = 90;
const CURRENT = 29;
const demand = (p: number) => Math.round(2600 * Math.exp(-p / 32) + 40);

export default function PriceSensitivity({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [price, setPrice] = useState<number>(CURRENT);

  const W = 316;
  const H = 150;
  const pl = 4;
  const pr = 4;
  const pt = 8;
  const pb = 18;

  const steps = 80;
  const prices = Array.from({ length: steps + 1 }, (_, i) => P_MIN + ((P_MAX - P_MIN) * i) / steps);
  const revenue = (p: number) => p * demand(p);

  let best = prices[0];
  prices.forEach((p) => {
    if (revenue(p) > revenue(best)) best = p;
  });
  best = Math.round(best);

  const dMax = demand(P_MIN);
  const rMax = revenue(best) * 1.08;
  const X = (p: number) => pl + ((p - P_MIN) / (P_MAX - P_MIN)) * (W - pl - pr);
  const YD = (d: number) => pt + (1 - d / (dMax || 1)) * (H - pt - pb);
  const YR = (r: number) => pt + (1 - r / (rMax || 1)) * (H - pt - pb);

  const dLine = prices.map((p) => `${X(p).toFixed(1)},${YD(demand(p)).toFixed(1)}`).join(" ");
  const rLine = prices.map((p) => `${X(p).toFixed(1)},${YR(revenue(p)).toFixed(1)}`).join(" ");

  const curRev = revenue(price);
  const bestRev = revenue(best);
  const upside = ((bestRev - revenue(CURRENT)) / (revenue(CURRENT) || 1)) * 100;
  const elasticity = (() => {
    const d1 = demand(price);
    const d2 = demand(price + 1);
    return ((d2 - d1) / (d1 || 1)) / (1 / (price || 1));
  })();

  return (
    <div
      style={{
        width: 356,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>
            Price sensitivity · Growth plan
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 4 }}>
            <span style={{ fontSize: 27, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>${price}</span>
            <span style={{ fontSize: 11.5, color: t.muted }}>/ seat / mo</span>
          </div>
        </div>
        <div style={{ marginLeft: "auto", textAlign: "right" }}>
          <div style={{ fontSize: 9.5, letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Revenue</div>
          <div style={{ fontSize: 15, fontWeight: 600, marginTop: 3, color: price === best ? t.ok : t.ink, fontVariantNumeric: "tabular-nums" }}>
            ${(curRev / 1000).toFixed(1)}k
          </div>
        </div>
      </div>

      <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ display: "block", marginTop: 12 }}>
        <line x1={pl} x2={W - pr} y1={H - pb} y2={H - pb} stroke={t.line} />
        {[0.33, 0.66].map((f) => (
          <line key={f} x1={pl} x2={W - pr} y1={pt + f * (H - pt - pb)} y2={pt + f * (H - pt - pb)} stroke={t.line} strokeDasharray="2 4" />
        ))}
        <polyline points={rLine} fill="none" stroke={t.ok} strokeWidth={1.6} strokeDasharray="4 3" opacity={0.85} />
        <polyline points={dLine} fill="none" stroke={t.accent} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />

        {/* revenue-max marker */}
        <line x1={X(best)} x2={X(best)} y1={YR(bestRev)} y2={H - pb} stroke={t.ok} strokeWidth={1} strokeDasharray="2 3" />
        <circle cx={X(best)} cy={YR(bestRev)} r={4} fill={t.bg} stroke={t.ok} strokeWidth={1.8} />
        <text x={X(best)} y={YR(bestRev) - 8} textAnchor="middle" fontSize={8.5} fontFamily={MONO} fill={t.ok}>
          max ${best}
        </text>

        {/* current-price marker */}
        <line x1={X(price)} x2={X(price)} y1={pt} y2={H - pb} stroke={t.ink2} strokeWidth={1} opacity={0.6} />
        <circle cx={X(price)} cy={YD(demand(price))} r={4} fill={t.accent} stroke={t.bg} strokeWidth={1.6} />

        {[10, 30, 50, 70, 90].map((p) => (
          <text key={p} x={X(p)} y={H - 4} textAnchor="middle" fontSize={8.5} fontFamily={MONO} fill={t.muted}>
            ${p}
          </text>
        ))}
      </svg>

      <input
        type="range"
        aria-label="Test price"
        min={P_MIN}
        max={P_MAX}
        step={1}
        value={price}
        onChange={(e) => setPrice(Number(e.target.value))}
        style={{ width: "100%", accentColor: t.accent, margin: "8px 0 0" }}
      />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 12, paddingTop: 11, borderTop: `1px solid ${t.line}` }}>
        <Stat t={t} label="Customers" value={demand(price).toLocaleString()} />
        <Stat t={t} label="Elasticity" value={elasticity.toFixed(2)} color={Math.abs(elasticity) > 1 ? t.warn : t.ok} />
        <Stat t={t} label="Upside @ max" value={`${upside >= 0 ? "+" : "−"}${Math.abs(upside).toFixed(1)}%`} color={upside >= 0 ? t.ok : t.bad} />
      </div>
      <div style={{ display: "flex", gap: 12, marginTop: 10, fontSize: 10.5, color: t.muted }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
          <span style={{ width: 12, height: 2, background: t.accent }} />
          demand
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
          <span style={{ width: 12, height: 0, borderTop: `2px dashed ${t.ok}` }} />
          revenue
        </span>
        <span style={{ marginLeft: "auto", fontFamily: MONO }}>current ${CURRENT}</span>
      </div>
    </div>
  );
}

function Stat({ t, label, value, color }: { t: (typeof THEME)["light"]; label: string; value: string; color?: string }) {
  return (
    <div>
      <div style={{ fontSize: 9.5, letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>{label}</div>
      <div style={{ fontSize: 15, fontWeight: 600, marginTop: 3, color: color ?? t.ink, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.01em" }}>
        {value}
      </div>
    </div>
  );
}
