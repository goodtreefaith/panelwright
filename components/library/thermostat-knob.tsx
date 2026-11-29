"use client";

// Thermostat Knob — single file, no dependencies besides React 18+.
// Copy this file into your app as components/thermostat-knob.tsx and render <ThermostatKnob />.

import { useRef, useState, type PointerEvent } from "react";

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

const MIN = 10;
const MAX = 32;
const NOW = 19.5;
const START = (135 * Math.PI) / 180;
const SWEEP = (270 * Math.PI) / 180;
const TICKS = 48;

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const fracOf = (temp: number) => (temp - MIN) / (MAX - MIN || 1);
const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

function ang(frac: number) {
  return START + frac * SWEEP;
}

export default function ThermostatKnob({
  theme = "dark",
  accent = { h: 15, s: 0.76, v: 0.97 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [temp, setTemp] = useState(22);
  const [mode, setMode] = useState<"heat" | "auto" | "cool">("auto");
  const dial = useRef<SVGSVGElement>(null);

  const setSnapped = (n: number) => setTemp(clamp(Math.round(n * 2) / 2, MIN, MAX));

  const fromEvent = (e: PointerEvent<SVGSVGElement>) => {
    const r = dial.current?.getBoundingClientRect();
    if (!r) return;
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    let a = Math.atan2(dy, dx);
    if (a < 0) a += Math.PI * 2;
    let d = a - START;
    if (d < 0) d += Math.PI * 2;
    if (d > SWEEP) d = d > SWEEP + (Math.PI * 2 - SWEEP) / 2 ? 0 : SWEEP;
    const next = MIN + (d / SWEEP) * (MAX - MIN);
    setSnapped(next);
  };

  const heating = mode === "heat" || (mode === "auto" && temp > NOW);
  const cooling = mode === "cool" || (mode === "auto" && temp < NOW);
  const badge = mode === "heat" ? `Heating to ${fmt(temp)}°` : mode === "cool" ? `Cooling to ${fmt(temp)}°` : heating ? `Heating to ${fmt(temp)}°` : cooling ? `Cooling to ${fmt(temp)}°` : `Holding ${fmt(temp)}°`;

  const cx = 125;
  const cy = 112;
  const nowF = fracOf(NOW);
  const setF = fracOf(temp);
  const lo = Math.min(nowF, setF);
  const hi = Math.max(nowF, setF);
  const knob = { x: cx + Math.cos(ang(setF)) * 96, y: cy + Math.sin(ang(setF)) * 96 };
  const dot = { x: cx + Math.cos(ang(nowF)) * 86, y: cy + Math.sin(ang(nowF)) * 86 };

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
        position: "relative",
        overflow: "hidden",
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
      }}
    >
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 90, background: `radial-gradient(80% 100% at 50% 120%, ${t.accent}2a, transparent 70%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M10 14.5V5a2 2 0 1 1 4 0v9.5a4 4 0 1 1-4 0z" />
          <circle cx="12" cy="17" r="1.2" fill={t.accent} stroke="none" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Living room</span>
        <span
          style={{
            marginLeft: "auto",
            display: "flex",
            alignItems: "center",
            gap: 5,
            padding: "3px 8px",
            borderRadius: 999,
            background: t.accentSoft,
            color: t.accent,
            fontSize: 10.5,
            fontWeight: 600,
          }}
        >
          <svg width="10" height="10" viewBox="0 0 12 12" fill={t.accent} aria-hidden>
            <path d="M6 11s4-2.4 4-5.4C10 3.4 8.4 2 6.6 2 7 3.2 6.2 4 5.2 4 4 4 3.2 3 3.4 1.8 2 2.6 1.2 4 2 5.6 2 8.6 6 11 6 11z" />
          </svg>
          {badge}
        </span>
      </div>

      <svg
        ref={dial}
        width="250"
        height="214"
        viewBox="0 0 250 214"
        role="slider"
        aria-label="Target temperature"
        aria-valuemin={MIN}
        aria-valuemax={MAX}
        aria-valuenow={temp}
        aria-valuetext={`${fmt(temp)} degrees`}
        tabIndex={0}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          fromEvent(e);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) fromEvent(e);
        }}
        onKeyDown={(e) => {
          const dir = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
          if (!dir) return;
          e.preventDefault();
          setSnapped(temp + dir * (e.shiftKey ? 1 : 0.5));
        }}
        style={{ display: "block", margin: "4px auto 0", cursor: "grab", touchAction: "none", outline: "none" }}
      >
        {Array.from({ length: TICKS }, (_, i) => {
          const f = i / (TICKS - 1 || 1);
          const a = ang(f);
          const hot = f >= lo - 0.001 && f <= hi + 0.001 && Math.abs(setF - nowF) > 0.01;
          const inner = 74;
          const outer = hot ? 90 : 84;
          return (
            <line
              key={i}
              x1={cx + Math.cos(a) * inner}
              y1={cy + Math.sin(a) * inner}
              x2={cx + Math.cos(a) * outer}
              y2={cy + Math.sin(a) * outer}
              stroke={hot ? t.accent : t.lineStrong}
              strokeWidth={hot ? 2.2 : 1.5}
              strokeLinecap="round"
              opacity={hot ? 1 : 0.85}
            />
          );
        })}
        <circle cx={dot.x} cy={dot.y} r="3.4" fill={t.ink} />
        <circle cx={knob.x} cy={knob.y} r="8" fill={t.bg} stroke={t.accent} strokeWidth="2.4" style={{ filter: `drop-shadow(0 0 6px ${t.accent})` }} />
        <circle cx={cx} cy={cy} r="62" fill={t.sunken} stroke={t.line} />
        <text x={cx} y={cy + 6} textAnchor="middle" fill={t.ink} fontFamily={SANS} fontSize="40" fontWeight="600" letterSpacing="-1">
          {fmt(temp)}°
        </text>
        <text x={cx} y={cy + 28} textAnchor="middle" fill={t.muted} fontFamily={SANS} fontSize="11">
          Now {fmt(NOW)}°C
        </text>
      </svg>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
        <Step label="Decrease temperature" glyph="−" disabled={temp <= MIN} onClick={() => setSnapped(temp - 0.5)} t={t} />
        <div
          style={{
            flex: 1,
            display: "flex",
            padding: 3,
            borderRadius: 999,
            background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)",
            border: `1px solid ${t.line}`,
          }}
        >
          {(["heat", "auto", "cool"] as const).map((m) => (
            <button
              key={m}
              aria-pressed={mode === m}
              onClick={() => setMode(m)}
              style={{
                flex: 1,
                height: 28,
                border: 0,
                borderRadius: 999,
                cursor: "pointer",
                font: "inherit",
                fontSize: 12,
                fontWeight: 580,
                background: mode === m ? t.raised : "transparent",
                color: mode === m ? t.ink : t.muted,
                boxShadow: mode === m ? `0 1px 0 ${t.lineStrong}` : "none",
                textTransform: "capitalize",
              }}
            >
              {m === "auto" ? "Auto" : m === "heat" ? "Heat" : "Cool"}
            </button>
          ))}
        </div>
        <Step label="Increase temperature" glyph="+" disabled={temp >= MAX} onClick={() => setSnapped(temp + 0.5)} t={t} />
      </div>
    </div>
  );
}

function Step({
  label,
  glyph,
  disabled,
  onClick,
  t,
}: {
  label: string;
  glyph: string;
  disabled: boolean;
  onClick: () => void;
  t: ReturnType<typeof kit>;
}) {
  return (
    <button
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      style={{
        width: 32,
        height: 32,
        borderRadius: 999,
        border: `1px solid ${t.line}`,
        background: "transparent",
        color: disabled ? t.muted : t.ink,
        opacity: disabled ? 0.45 : 1,
        cursor: disabled ? "default" : "pointer",
        font: "inherit",
        fontSize: 18,
        lineHeight: 1,
      }}
    >
      {glyph}
    </button>
  );
}
