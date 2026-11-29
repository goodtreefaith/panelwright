"use client";

// Tick Gauge — single file, no dependencies besides React 18+.
// Copy this file into your app as components/tick-gauge.tsx and render <TickGauge />.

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

const TICKS = 42;
const SIZE = 230;

function readValue(clientX: number, clientY: number, el: SVGSVGElement) {
  const rec = el.getBoundingClientRect();
  const cx = rec.left + rec.width / 2;
  const cy = rec.top + rec.height * 0.58;
  const dx = clientX - cx;
  const dy = clientY - cy;
  if (dy > 18) return dx < 0 ? 0 : 100;
  const ang = Math.atan2(dy, dx);
  const clamped = Math.min(0, Math.max(-Math.PI, ang));
  return Math.round(((clamped + Math.PI) / Math.PI) * 100);
}

export default function TickGauge({
  theme = "dark",
  accent = { h: 15, s: 0.8, v: 0.98 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100) => `hsl(${accent.h} ${s}% ${l}%)`;
  const [value, setValue] = useState(72);
  const label = value < 40 ? "Low" : value < 80 ? "Steady" : "Pushing";
  const cx = SIZE / 2;
  const cy = SIZE * 0.58;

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(90% 55% at 50% 100%, ${t.accent}28, transparent 62%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
          <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Performance</span>
        <span style={{ marginLeft: "auto", padding: "3px 8px", borderRadius: 999, border: `1px solid ${t.accent}`, color: t.accent, fontSize: 10.5, fontWeight: 650 }}>
          {label}
        </span>
      </div>

      <svg
        width="100%"
        viewBox={`0 0 ${SIZE} 188`}
        style={{ display: "block", marginTop: 4, cursor: "grab", touchAction: "none" }}
        role="slider"
        aria-label="Performance"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        tabIndex={0}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setValue(readValue(e.clientX, e.clientY, e.currentTarget)); }}
        onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) setValue(readValue(e.clientX, e.clientY, e.currentTarget)); }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowUp") setValue((v) => Math.min(100, v + 1));
          if (e.key === "ArrowLeft" || e.key === "ArrowDown") setValue((v) => Math.max(0, v - 1));
        }}
      >
        {Array.from({ length: TICKS }, (_, i) => {
          const f = i / (TICKS - 1);
          const ang = Math.PI + f * Math.PI;
          const on = f <= value / 100 + 0.0001;
          const head = Math.abs(f * 100 - value) <= 100 / TICKS;
          const r0 = 62;
          const r1 = head ? 86 : 80;
          const x0 = cx + Math.cos(ang) * r0;
          const y0 = cy + Math.sin(ang) * r0;
          const x1 = cx + Math.cos(ang) * r1;
          const y1 = cy + Math.sin(ang) * r1;
          const color = on ? (head ? t.accent : A(38 + f * 28)) : (t.dark ? "rgba(255,255,255,0.16)" : "rgba(0,0,0,0.14)");
          return (
            <line
              key={i}
              x1={x0}
              y1={y0}
              x2={x1}
              y2={y1}
              stroke={color}
              strokeWidth={head ? 3.2 : 2.4}
              strokeLinecap="round"
              opacity={on ? 1 : 0.85}
              style={{ filter: head ? `drop-shadow(0 0 6px ${t.accent})` : undefined }}
            />
          );
        })}
        <text x={cx} y={cy - 2} textAnchor="middle" fontSize="40" fontWeight="600" fill={t.ink} fontFamily={SANS} letterSpacing="-0.04em">{value}</text>
        <text x={cx} y={cy + 16} textAnchor="middle" fontSize="12" fill={t.muted} fontFamily={SANS}>%</text>
        <text x={36} y={176} fontSize="11" fontFamily={MONO} fill={t.muted}>0</text>
        <text x={SIZE - 36} y={176} textAnchor="end" fontSize="11" fontFamily={MONO} fill={t.muted}>100</text>
      </svg>

      <div style={{ position: "relative", textAlign: "center", fontSize: 12, color: t.muted, marginTop: 2 }}>
        Drag the dial to adjust
      </div>
    </div>
  );
}
