"use client";

// Thermostat Knob — single file, no dependencies besides React 18+.
// Copy this file into your app as components/thermostat-knob.tsx and render <ThermostatKnob />.

import { useRef, useState } from "react";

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
const MIN = 16;
const MAX = 30;
const START = 135; // degrees, measured clockwise from 12 o'clock-ish (SVG angle space)
const SWEEP = 270;

type Mode = "Heat" | "Cool" | "Auto" | "Off";
const MODES: Mode[] = ["Heat", "Cool", "Auto", "Off"];

export default function ThermostatKnob({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [target, setTarget] = useState(22.5);
  const [mode, setMode] = useState<Mode>("Auto");
  const ref = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const size = 190;
  const c = size / 2;
  const R = 78;
  const frac = (target - MIN) / (MAX - MIN || 1);
  const ang = START + frac * SWEEP;
  const rad = (a: number) => (a * Math.PI) / 180;
  const pt = (r: number, a: number) => [c + Math.cos(rad(a)) * r, c + Math.sin(rad(a)) * r] as const;
  const arc = (a0: number, a1: number, r: number) => {
    const [x0, y0] = pt(r, a0);
    const [x1, y1] = pt(r, a1);
    return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
  };
  const current = 20.4;
  const curAng = START + ((current - MIN) / (MAX - MIN || 1)) * SWEEP;
  const warm = target > 24 ? t.bad : target < 19 ? t.accent : t.warn;
  const active = mode !== "Off";
  const color = active ? (mode === "Cool" ? t.accent : mode === "Heat" ? t.bad : warm) : t.muted;

  const fromPointer = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    let deg = (Math.atan2(dy, dx) * 180) / Math.PI;
    if (deg < 0) deg += 360;
    let rel = deg - START;
    if (rel < 0) rel += 360;
    if (rel > SWEEP) rel = rel - SWEEP < (360 - SWEEP) / 2 ? SWEEP : 0;
    const v = MIN + (rel / SWEEP) * (MAX - MIN);
    setTarget(Math.round(v * 2) / 2);
  };

  const [kx, ky] = pt(R, ang);
  const [cx2, cy2] = pt(R, curAng);

  return (
    <div
      style={{
        width: 320,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>Living room</div>
        <span style={{ marginLeft: "auto", fontSize: 9.5, color: t.muted, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
          now {current.toFixed(1)}°C
        </span>
      </div>

      <div
        ref={ref}
        role="slider"
        aria-label="Target temperature"
        aria-valuemin={MIN}
        aria-valuemax={MAX}
        aria-valuenow={target}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowUp") setTarget((v) => Math.min(MAX, v + 0.5));
          if (e.key === "ArrowLeft" || e.key === "ArrowDown") setTarget((v) => Math.max(MIN, v - 0.5));
        }}
        onPointerDown={(e) => {
          dragging.current = true;
          (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
          fromPointer(e);
        }}
        onPointerMove={(e) => dragging.current && fromPointer(e)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
        style={{ position: "relative", width: size, height: size, margin: "8px auto 0", touchAction: "none", cursor: "grab", outline: "none" }}
      >
        <svg width={size} height={size}>
          <path d={arc(START, START + SWEEP, R)} fill="none" stroke={t.panel} strokeWidth="12" strokeLinecap="round" />
          <path d={arc(START, ang, R)} fill="none" stroke={color} strokeWidth="12" strokeLinecap="round" opacity={active ? 1 : 0.4} />
          {Array.from({ length: 29 }, (_, i) => {
            const a = START + (i / 28) * SWEEP;
            const [x0, y0] = pt(R - 14, a);
            const [x1, y1] = pt(R - (i % 2 === 0 ? 20 : 17), a);
            return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={t.line} strokeWidth="1" />;
          })}
          <circle cx={c} cy={c} r="52" fill={t.panel} stroke={t.line} />
          <circle cx={cx2} cy={cy2} r="3" fill={t.bg} stroke={t.muted} strokeWidth="1.5" />
          <circle cx={kx} cy={ky} r="9" fill={t.bg} stroke={color} strokeWidth="3" style={{ filter: "drop-shadow(0 1px 2px rgba(0,0,0,.2))" }} />
          <text x={c} y={c + 8} textAnchor="middle" fontSize="34" fontWeight="600" fill={active ? t.ink : t.muted} style={{ fontVariantNumeric: "tabular-nums", letterSpacing: "-0.04em" }}>
            {target.toFixed(1)}
          </text>
          <text x={c} y={c + 24} textAnchor="middle" fontSize="9" fill={t.muted} fontFamily={MONO} letterSpacing="1.2">
            {active ? `TARGET °C` : "SYSTEM OFF"}
          </text>
          <text x={pt(R + 1, START)[0] - 4} y={pt(R + 1, START)[1] + 16} textAnchor="middle" fontSize="9" fill={t.muted} fontFamily={MONO}>{MIN}</text>
          <text x={pt(R + 1, START + SWEEP)[0] + 4} y={pt(R + 1, START + SWEEP)[1] + 16} textAnchor="middle" fontSize="9" fill={t.muted} fontFamily={MONO}>{MAX}</text>
        </svg>
      </div>

      <div style={{ display: "flex", gap: 4, marginTop: 8, background: t.panel, padding: 3, borderRadius: 8 }}>
        {MODES.map((m) => (
          <button
            key={m}
            aria-label={`Set mode ${m}`}
            aria-pressed={mode === m}
            onClick={() => setMode(m)}
            style={{
              flex: 1,
              border: "none",
              borderRadius: 6,
              padding: "5px 0",
              fontSize: 10.5,
              cursor: "pointer",
              fontFamily: "inherit",
              background: mode === m ? t.bg : "transparent",
              color: mode === m ? t.ink : t.muted,
              boxShadow: mode === m ? `0 0 0 1px ${t.line}` : "none",
            }}
          >
            {m}
          </button>
        ))}
      </div>
    </div>
  );
}
