"use client";

// Rotation Ruler — single file, no dependencies besides React 18+.
// Copy this file into your app as components/rotation-ruler.tsx and render <RotationRuler />.

import { useRef, useState, type KeyboardEvent } from "react";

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
    A,
  };
}

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

const RANGE = 30; // visible degrees either side of zero
const PRESETS = [-90, -45, 0, 45, 90];

export default function RotationRuler({
  theme = "dark",
  accent = { h: 258, s: 0.58, v: 0.89 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [angle, setAngle] = useState(-8);
  const [base, setBase] = useState(0);
  const ruler = useRef<HTMLDivElement>(null);

  const setFromX = (clientX: number) => {
    const r = ruler.current?.getBoundingClientRect();
    if (!r) return;
    const f = clamp((clientX - r.left) / (r.width || 1), 0, 1);
    setAngle(Math.round((f * RANGE * 2 - RANGE) * 10) / 10);
  };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    setAngle((a) => clamp(Math.round((a + d * (e.shiftKey ? 1 : 0.1)) * 10) / 10, -RANGE, RANGE));
  };

  const total = base + angle;
  const zoom = 1 + Math.abs(Math.sin((Math.abs(total) * Math.PI) / 180)) * 1.25 + (Math.abs(base) === 90 ? 0.15 : 0);
  const pos = ((angle + RANGE) / (RANGE * 2)) * 100;
  const dirty = angle !== 0 || base !== 0;

  return (
    <div
      style={{
        width: 340,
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

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M6 2v14a2 2 0 0 0 2 2h14" />
          <path d="M18 22V8a2 2 0 0 0-2-2H2" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Straighten</span>
        <button
          aria-label="Reset rotation"
          onClick={() => {
            setAngle(0);
            setBase(0);
          }}
          style={{
            marginLeft: "auto",
            border: `1px solid ${t.line}`,
            borderRadius: 7,
            padding: "3px 9px",
            font: "inherit",
            fontSize: 9.5,
            cursor: "pointer",
            background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)",
            color: dirty ? t.ink : t.muted,
          }}
        >
          Reset
        </button>
      </div>

      {/* preview */}
      <div style={{ position: "relative", marginTop: 12, height: 124, borderRadius: 12, overflow: "hidden", border: `1px solid ${t.line}`, background: t.sunken }}>
        <svg width="100%" height="124" viewBox="0 0 306 124" preserveAspectRatio="xMidYMid slice" style={{ display: "block" }} role="img" aria-label={`Photo rotated ${total.toFixed(1)} degrees`}>
          <g style={{ transform: `rotate(${total}deg) scale(${zoom})`, transformOrigin: "153px 62px", transition: "transform .08s linear" }}>
            <rect width="306" height="124" fill={t.A(84, 55)} />
            <rect width="306" height="64" fill={t.A(78, 62)} opacity="0.7" />
            <rect y="62" width="306" height="70" fill={t.dark ? "#4a5f8a" : "#6c86b6"} />
            <circle cx="182" cy="52" r="14" fill="#fff4dc" />
            {[0, 1, 2].map((i) => (
              <rect key={i} x={170 + i * 4} y={68 + i * 6} width={36 - i * 8} height="2" rx="1" fill="#e9e4d8" opacity="0.85" />
            ))}
            <path d="M82 38v26h-20z" fill="#1e2433" />
            <path d="M60 66h26l-4 4H64z" fill="#1e2433" />
          </g>
          {/* rule-of-thirds grid */}
          {[102, 204].map((x) => (
            <line key={x} x1={x} y1="0" x2={x} y2="124" stroke="#ffffff" strokeOpacity="0.28" />
          ))}
          {[41, 82].map((y) => (
            <line key={y} x1="0" y1={y} x2="306" y2={y} stroke="#ffffff" strokeOpacity="0.28" />
          ))}
        </svg>
        <span style={{ position: "absolute", right: 8, bottom: 8, padding: "2px 7px", borderRadius: 999, background: "rgba(0,0,0,0.55)", color: "#f5f5f4", fontFamily: MONO, fontSize: 9, fontVariantNumeric: "tabular-nums" }}>
          {zoom.toFixed(2)}×
        </span>
      </div>

      {/* readout */}
      <div style={{ textAlign: "center", marginTop: 12, position: "relative", fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontFamily: SANS, fontVariantNumeric: "tabular-nums" }}>
        {angle < 0 ? "\u2212" : angle > 0 ? "+" : ""}
        {Math.abs(angle).toFixed(1)}°
      </div>

      {/* ruler */}
      <div
        ref={ruler}
        role="slider"
        tabIndex={0}
        aria-label="Straighten angle"
        aria-valuemin={-RANGE}
        aria-valuemax={RANGE}
        aria-valuenow={angle}
        onKeyDown={key}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setFromX(e.clientX);
        }}
        onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && setFromX(e.clientX)}
        style={{ position: "relative", height: 34, marginTop: 6, cursor: "ew-resize", touchAction: "none", outline: "none" }}
      >
        {Array.from({ length: RANGE * 2 + 1 }).map((_, i) => {
          const deg = i - RANGE;
          const big = deg % 15 === 0;
          const mid = deg % 5 === 0;
          const isZero = deg === 0;
          return (
            <span
              key={i}
              style={{
                position: "absolute",
                left: `${(i / (RANGE * 2)) * 100}%`,
                top: big ? 2 : mid ? 5 : 8,
                width: 1,
                height: big ? 18 : mid ? 12 : 6,
                background: isZero ? t.accent : big ? t.ink2 : t.lineStrong,
                opacity: Math.abs(deg - angle) < 2 ? 1 : 0.8,
              }}
            />
          );
        })}
        <span style={{ position: "absolute", left: `${pos}%`, top: 0, width: 2, height: 24, marginLeft: -1, borderRadius: 1, background: t.ink, boxShadow: t.dark ? "0 0 8px rgba(255,255,255,0.35)" : "none" }} />
        {[-30, -15, 0, 15, 30].map((d) => (
          <span key={d} style={{ position: "absolute", top: 26, left: `${((d + RANGE) / (RANGE * 2)) * 100}%`, transform: "translateX(-50%)", fontFamily: MONO, fontSize: 8, color: d === 0 ? t.accent : t.muted }}>
            {d}
          </span>
        ))}
      </div>

      {/* presets */}
      <div style={{ display: "flex", gap: 1, padding: 2, marginTop: 14, borderRadius: 7, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}`, position: "relative" }}>
        {PRESETS.map((p) => (
          <button
            key={p}
            aria-label={`Rotate to ${p} degrees`}
            aria-pressed={base === p}
            onClick={() => setBase(p)}
            style={{
              flex: 1,
              border: 0,
              borderRadius: 5,
              padding: "5px 0",
              font: "inherit",
              fontFamily: MONO,
              fontSize: 9.5,
              cursor: "pointer",
              background: base === p ? t.raised : "transparent",
              color: base === p ? t.ink : t.muted,
              boxShadow: base === p ? `0 1px 0 ${t.lineStrong}` : "none",
            }}
          >
            {p < 0 ? "\u2212" : ""}
            {Math.abs(p)}°
          </button>
        ))}
      </div>
    </div>
  );
}
