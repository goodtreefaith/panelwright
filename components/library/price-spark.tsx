"use client";

// Price Spark — single file, no dependencies besides React 18+.
// Copy this file into your app as components/price-spark.tsx and render <PriceSpark />.

import { useEffect, useState } from "react";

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

const OPEN = 107_780.12;
const SEED = [
  0, 120, -40, 90, -60, 30, 210, 260, 120, -90, -120, -140, -60, -110, 20, -80, -150, -190, -170, -80, -10, 40, 140, 230, 310, 380, 290,
  340, 420, 410, 540, 680, 790, 880, 980, 1180, 1420, 1610,
].map((d) => OPEN + d);

export default function PriceSpark({
  theme = "dark",
  accent = { h: 253, s: 0.51, v: 0.95 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [series, setSeries] = useState<number[]>(SEED);

  useEffect(() => {
    const id = window.setInterval(() => {
      setSeries((s) => {
        const last = s[s.length - 1];
        const next = last + (Math.random() - 0.46) * 160;
        return [...s.slice(1), next];
      });
    }, 1600);
    return () => window.clearInterval(id);
  }, []);

  const last = series[series.length - 1];
  const delta = ((last - OPEN) / (OPEN || 1)) * 100;
  const up = delta >= 0;
  const [whole, cents] = last.toFixed(2).split(".");
  const wholeFmt = Number(whole).toLocaleString();

  const W = 320;
  const H = 96;
  const lo = Math.min(...series, OPEN) - 40;
  const hi = Math.max(...series, OPEN) + 40;
  const x = (i: number) => (i / ((series.length - 1) || 1)) * W;
  const y = (v: number) => H - ((v - lo) / ((hi - lo) || 1)) * H;
  const line = series.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  const area = `${line} L${W} ${H} L0 ${H}Z`;
  const tone = up ? t.ok : t.bad;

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
            background: `radial-gradient(120% 70% at 50% 130%, ${t.accent}26, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 10, position: "relative" }}>
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 10,
            background: t.accentSoft,
            border: `1px solid ${t.accent}44`,
            color: t.accent,
            display: "grid",
            placeItems: "center",
            fontSize: 14,
            fontWeight: 600,
          }}
        >
          A
        </div>
        <div style={{ lineHeight: 1.25 }}>
          <div style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Acme Corp</div>
          <div style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted, letterSpacing: "0.04em" }}>ACME</div>
        </div>
        <span
          style={{
            marginLeft: "auto",
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            padding: "3px 8px",
            borderRadius: 8,
            fontSize: 9.5,
            fontWeight: 600,
            background: t.raised,
            border: `1px solid ${t.line}`,
          }}
        >
          <span style={{ width: 5, height: 5, borderRadius: "50%", background: t.accent, boxShadow: t.accentGlow }} />
          Live
        </span>
      </div>

      <div style={{ position: "relative", marginTop: 14, display: "flex", alignItems: "baseline" }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          ${wholeFmt}
        </span>
        <span style={{ fontSize: 17, fontWeight: 600, color: t.muted, fontVariantNumeric: "tabular-nums" }}>.{cents}</span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            padding: "3px 8px",
            borderRadius: 8,
            fontFamily: MONO,
            fontSize: 9.5,
            fontWeight: 600,
            color: tone,
            background: `${tone}1f`,
            border: `1px solid ${tone}44`,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke={tone} strokeWidth="2.600" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d={up ? "M3 17l6-6 4 4 8-8M15 7h6v6" : "M3 7l6 6 4-4 8 8M15 17h6v-6"} />
          </svg>
          {up ? "+" : ""}
          {delta.toFixed(2)}%
        </span>
        <span style={{ fontSize: 10.500, color: t.muted }}>since open</span>
      </div>

      <div style={{ position: "relative", marginTop: 14, marginLeft: -2 }}>
        <svg width={W} height={H + 8} viewBox={`0 -4 ${W} ${H + 8}`} style={{ display: "block", overflow: "visible" }} role="img" aria-label="Price since open">
          <defs>
            <linearGradient id="ps-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={t.accent} stopOpacity="0.32" />
              <stop offset="1" stopColor={t.accent} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={area} fill="url(#ps-area)" />
          <line x1="0" x2={W} y1={y(OPEN)} y2={y(OPEN)} stroke={t.lineStrong} strokeDasharray="2 3" />
          <text x={W} y={y(OPEN) - 4} textAnchor="end" fontSize="7.500" fontFamily={MONO} letterSpacing="0.1em" fill={t.muted}>
            OPEN
          </text>
          <path d={line} fill="none" stroke={t.accent} strokeWidth="1.700" strokeLinejoin="round" strokeLinecap="round" />
          <circle cx={x(series.length - 1)} cy={y(last)} r="6.500" fill={t.accent} opacity="0.25" />
          <circle cx={x(series.length - 1)} cy={y(last)} r="3.200" fill={t.accent} stroke={t.dark ? "#f5f5f4" : "#ffffff"} strokeWidth="1.200" style={{ filter: `drop-shadow(0 0 6px ${t.accent})` }} />
        </svg>
        <div style={{ display: "flex", justifyContent: "space-between", height: 7, marginTop: 4 }}>
          {Array.from({ length: 41 }).map((_, i) => (
            <span key={i} style={{ width: 1, height: i % 10 === 0 ? 7 : 4, background: t.lineStrong }} />
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontFamily: MONO, fontSize: 8.500, letterSpacing: "0.1em", color: t.muted }}>
          <span>1 MIN AGO</span>
          <span>NOW</span>
        </div>
      </div>
    </div>
  );
}
