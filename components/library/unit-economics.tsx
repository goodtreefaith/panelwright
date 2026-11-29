"use client";

// Unit Economics — single file, no dependencies besides React 18+.
// Copy this file into your app as components/unit-economics.tsx and render <UnitEconomics />.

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

export default function UnitEconomics({
  theme = "dark",
  accent = { h: 147, s: 0.66, v: 0.76 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [arpu, setArpu] = useState(49);
  const [margin, setMargin] = useState(80);
  const [churn, setChurn] = useState(3);
  const [cac, setCac] = useState(420);

  const contribution = arpu * (margin / 100);
  const ltv = contribution / ((churn || 1) / 100);
  const life = 1 / ((churn || 1) / 100);
  const payback = contribution <= 0 ? 0 : cac / contribution;
  const ratio = ltv / (cac || 1);
  const verdict = ratio >= 3 ? "Healthy" : ratio >= 1 ? "Tight" : "Risky";
  const tone = ratio >= 3 ? t.ok : ratio >= 1 ? t.warn : t.bad;
  const note =
    ratio >= 3
      ? "Healthy, room to spend more on growth"
      : ratio >= 1
        ? "Thin, watch the payback"
        : "Below 1:1, losing money on each customer";

  const size = 220;
  const cx = size / 2;
  const cy = 118;
  const radius = 86;
  const clamped = Math.max(0, Math.min(6, ratio));
  const ang = Math.PI * (1 - clamped / 6);
  const nx = cx + Math.cos(ang) * (radius - 8);
  const ny = cy - Math.sin(ang) * (radius - 8);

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(80% 50% at 50% 20%, ${t.accent}18, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <rect x="5" y="3" width="14" height="18" rx="2" />
          <path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Unit economics</span>
        <span style={{ marginLeft: "auto", padding: "3px 8px", borderRadius: 99, background: `${tone}22`, color: tone, fontSize: 10.5, fontWeight: 650 }}>
          {verdict}
        </span>
      </div>

      <div style={{ position: "relative", display: "grid", placeItems: "center", marginTop: 4 }}>
        <svg width={size} height="132" role="img" aria-label={`LTV to CAC ${ratio.toFixed(1)} to 1`}>
          {Array.from({ length: 31 }, (_, i) => {
            const value = (i / 30) * 6;
            const a = Math.PI * (1 - value / 6);
            const inner = radius - 12;
            const outer = radius;
            const on = value <= clamped;
            return (
              <line
                key={i}
                x1={cx + Math.cos(a) * inner}
                y1={cy - Math.sin(a) * inner}
                x2={cx + Math.cos(a) * outer}
                y2={cy - Math.sin(a) * outer}
                stroke={on ? t.accent : t.lineStrong}
                strokeWidth="2"
                strokeLinecap="round"
              />
            );
          })}
          <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={t.ink} strokeWidth="2" strokeLinecap="round" />
          <circle cx={cx} cy={cy} r="4" fill={t.ink} />
          <text x={cx - 18} y={cy + 8} textAnchor="middle" fontSize="28" fontWeight="600" fill={t.ink} fontFamily={SANS} letterSpacing="-0.03em">
            {ratio.toFixed(1)}
          </text>
          <text x={cx + 28} y={cy + 4} fontSize="12" fill={t.muted} fontFamily={SANS}>
            : 1
          </text>
        </svg>
      </div>
      <div style={{ position: "relative", marginTop: -6, textAlign: "center", fontSize: 12, color: t.ink2 }}>{note}</div>

      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, marginTop: 12 }}>
        {[
          { k: "LTV", v: `$${Math.round(ltv).toLocaleString()}` },
          { k: "PAYBACK", v: `${payback.toFixed(1)} mo` },
          { k: "LIFETIME", v: `${Math.round(life)} mo` },
        ].map((c) => (
          <div key={c.k} style={{ background: t.sunken, border: `1px solid ${t.line}`, borderRadius: 10, padding: "8px 8px" }}>
            <div style={{ fontFamily: MONO, fontSize: 8, letterSpacing: "0.1em", color: t.muted }}>{c.k}</div>
            <div style={{ marginTop: 3, fontSize: 14, fontWeight: 650, fontVariantNumeric: "tabular-nums" }}>{c.v}</div>
          </div>
        ))}
      </div>

      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 12 }}>
        <Ruler label="ARPU / mo" value={`$${arpu}`} min={10} max={120} step={1} valueN={arpu} onChange={setArpu} accent={t.accent} track={t.raised} ticks={t.lineStrong} knob={t.ink} />
        <Ruler label="Margin" value={`${margin}%`} min={20} max={90} step={1} valueN={margin} onChange={setMargin} accent={t.accent} track={t.raised} ticks={t.lineStrong} knob={t.ink} />
        <Ruler label="Churn / mo" value={`${churn}%`} min={0.5} max={12} step={0.5} valueN={churn} onChange={setChurn} accent={t.accent} track={t.raised} ticks={t.lineStrong} knob={t.ink} />
        <Ruler label="CAC" value={`$${cac}`} min={80} max={1200} step={10} valueN={cac} onChange={setCac} accent={t.accent} track={t.raised} ticks={t.lineStrong} knob={t.ink} />
      </div>
    </div>
  );
}

function Ruler({
  label,
  value,
  min,
  max,
  step,
  valueN,
  onChange,
  accent,
  track,
  ticks,
  knob,
}: {
  label: string;
  value: string;
  min: number;
  max: number;
  step: number;
  valueN: number;
  onChange: (n: number) => void;
  accent: string;
  track: string;
  ticks: string;
  knob: string;
}) {
  const pct = ((valueN - min) / (max - min || 1)) * 100;
  function pick(clientX: number, rect: DOMRect) {
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / (rect.width || 1)));
    const raw = min + ratio * (max - min);
    const stepped = Math.round(raw / step) * step;
    onChange(Math.min(max, Math.max(min, Number(stepped.toFixed(2)))));
  }
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11 }}>
        <span style={{ color: "inherit", opacity: 0.75 }}>{label}</span>
        <span style={{ fontFamily: MONO }}>{value}</span>
      </div>
      <div
        style={{ position: "relative", height: 16, marginTop: 4, cursor: "pointer", touchAction: "none" }}
        onPointerDown={(e) => {
          (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
          pick(e.clientX, (e.currentTarget as HTMLDivElement).getBoundingClientRect());
        }}
        onPointerMove={(e) => {
          if (!(e.currentTarget as HTMLDivElement).hasPointerCapture(e.pointerId)) return;
          pick(e.clientX, (e.currentTarget as HTMLDivElement).getBoundingClientRect());
        }}
      >
        <div style={{ position: "absolute", left: 0, right: 0, top: 7, height: 3, borderRadius: 2, background: track, backgroundImage: `repeating-linear-gradient(90deg, ${ticks} 0 1px, transparent 1px 5px)` }} />
        <div style={{ position: "absolute", left: 0, top: 7, height: 3, width: `${pct}%`, borderRadius: 2, background: accent }} />
        <div style={{ position: "absolute", top: 2, width: 12, height: 12, marginLeft: -6, left: `${pct}%`, borderRadius: 99, background: knob, boxShadow: "0 1px 3px rgba(0,0,0,0.4)" }} />
      </div>
    </div>
  );
}
