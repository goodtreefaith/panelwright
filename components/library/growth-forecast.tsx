"use client";

// Growth Forecast — single file, no dependencies besides React 18+.
// Copy this file into your app as components/growth-forecast.tsx and render <GrowthForecast />.

import { useRef, useState } from "react";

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

const HIST = [1.62, 1.68, 1.74, 1.8, 1.88, 1.94, 2.02, 2.1, 2.18, 2.26, 2.33, 2.4];
const TODAY = 2.4;

function FillSlider({
  min,
  max,
  value,
  onChange,
  color,
  track,
}: {
  min: number;
  max: number;
  value: number;
  onChange: (v: number) => void;
  color: string;
  track: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const pct = Math.min(1, Math.max(0, (value - min) / (max - min || 1)));
  const setFrom = (clientX: number) => {
    const box = ref.current?.getBoundingClientRect();
    if (!box || box.width === 0) return;
    const p = Math.min(1, Math.max(0, (clientX - box.left) / box.width));
    onChange(min + p * (max - min));
  };
  return (
    <div
      ref={ref}
      role="slider"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={Math.round(value * 10) / 10}
      tabIndex={0}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        setFrom(e.clientX);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) setFrom(e.clientX);
      }}
      style={{ position: "relative", height: 18, cursor: "pointer", touchAction: "none", marginTop: 4 }}
    >
      <div style={{ position: "absolute", left: 0, right: 0, top: 7, height: 4, borderRadius: 2, background: track }} />
      <div style={{ position: "absolute", left: 0, top: 7, height: 4, width: `${pct * 100}%`, borderRadius: 2, background: color }} />
      <div
        style={{
          position: "absolute",
          left: `calc(${pct * 100}% - 7px)`,
          top: 2,
          width: 14,
          height: 14,
          borderRadius: 999,
          background: "#fff",
          boxShadow: "0 1px 3px rgba(0,0,0,0.45)",
        }}
      />
    </div>
  );
}

export default function GrowthForecast({
  theme = "dark",
  accent = { h: 13, s: 0.68, v: 0.85 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [growth, setGrowth] = useState(6);
  const [churn, setChurn] = useState(1.5);
  const net = (growth - churn) / 100;
  const safe = Math.max(net, -0.8);
  const multiple = Math.pow(1 + safe, 12);
  const arr = TODAY * multiple;
  const future = Array.from({ length: 13 }, (_, i) => TODAY * Math.pow(1 + safe, i));
  const high = future.map((v, i) => v * (1 + 0.012 * i));
  const low = future.map((v, i) => v * (1 - 0.01 * i));
  const all = [...HIST, ...high, ...low];
  const min = Math.min(...all, TODAY) * 0.92;
  const max = Math.max(...all, TODAY) * 1.08 || 1;
  const W = 328;
  const H = 112;
  const xHist = (i: number) => (i / 11) * (W * 0.48);
  const xFut = (i: number) => W * 0.48 + (i / 12) * (W * 0.52);
  const yOf = (v: number) => 8 + (1 - (v - min) / (max - min || 1)) * (H - 18);
  const histPath = HIST.map((v, i) => `${i === 0 ? "M" : "L"}${xHist(i).toFixed(1)} ${yOf(v).toFixed(1)}`).join(" ");
  const futPath = future.map((v, i) => `${i === 0 ? "M" : "L"}${xFut(i).toFixed(1)} ${yOf(v).toFixed(1)}`).join(" ");
  const band = [
    ...high.map((v, i) => `${i === 0 ? "M" : "L"}${xFut(i).toFixed(1)} ${yOf(v).toFixed(1)}`),
    ...low
      .slice()
      .reverse()
      .map((v, i) => `L${xFut(low.length - 1 - i).toFixed(1)} ${yOf(v).toFixed(1)}`),
    "Z",
  ].join(" ");
  const todayX = xFut(0);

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
            background: `radial-gradient(120% 70% at 50% -20%, ${t.accent}12, transparent 55%), radial-gradient(80% 40% at 80% 120%, ${t.accent}18, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
            <path d="m12 3 1.6 4.8L18 9.2l-4.4 1.4L12 16l-1.6-5.4L6 9.2l4.4-1.4L12 3z" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>ARR forecast</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
            12 MONTHS OUT
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10 }}>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
            ${arr.toFixed(2)}M
          </span>
          <span
            style={{
              fontFamily: MONO,
              fontSize: 11,
              fontWeight: 650,
              color: t.accent,
              background: t.accentSoft,
              borderRadius: 8,
              padding: "2px 6px",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {multiple.toFixed(2)}×
          </span>
        </div>
        <div style={{ marginTop: 3, fontSize: 11.5, color: t.muted }}>
          From ${TODAY.toFixed(2)}M today at {((growth - churn)).toFixed(1)}% net a month
        </div>

        <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} style={{ display: "block", marginTop: 8 }} role="img" aria-label="ARR history and 12 month forecast">
          <rect x={todayX} y={0} width={W - todayX} height={H} fill={t.dark ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.03)"} />
          <path d={band} fill={t.accent} opacity={0.22} />
          <path d={histPath} fill="none" stroke={t.ink2} strokeWidth="1.6" strokeLinejoin="round" />
          <path d={futPath} fill="none" stroke={t.accent} strokeWidth="1.7" strokeDasharray="4 3" strokeLinejoin="round" />
          <line x1={todayX} y1={4} x2={todayX} y2={H - 4} stroke={t.lineStrong} strokeDasharray="2 3" />
        </svg>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 8, letterSpacing: "0.08em", color: t.muted }}>
          <span>11 MO AGO</span>
          <span style={{ transform: "translateX(18%)" }}>TODAY</span>
          <span>+12 MO</span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginTop: 10 }}>
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11 }}>
              <span style={{ color: t.ink2 }}>New growth</span>
              <span style={{ fontFamily: MONO, color: t.accent, fontVariantNumeric: "tabular-nums" }}>{growth.toFixed(1)}% <span style={{ color: t.muted }}>a month</span></span>
            </div>
            <FillSlider min={0} max={12} value={growth} onChange={setGrowth} color={t.accent} track={t.raised} />
          </div>
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11 }}>
              <span style={{ color: t.ink2 }}>Churn</span>
              <span style={{ fontFamily: MONO, color: t.bad, fontVariantNumeric: "tabular-nums" }}>{churn.toFixed(1)}% <span style={{ color: t.muted }}>a month</span></span>
            </div>
            <FillSlider min={0} max={8} value={churn} onChange={setChurn} color={t.bad} track={t.raised} />
          </div>
        </div>
      </div>
    </div>
  );
}
