"use client";

// Editor Sliders — single file, no dependencies besides React 18+.
// Copy this file into your app as components/editor-sliders.tsx and render <EditorSliders />.

import { useRef, useState, type KeyboardEvent, type PointerEvent as PE } from "react";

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

const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));

type Kind = "ev" | "tint" | "wb";
const DEFAULTS: Record<Kind, number> = { ev: 0, tint: 0, wb: 5500 };

export default function EditorSliders({
  theme = "dark",
  accent = { h: 27, s: 0.72, v: 0.95 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [v, setV] = useState<Record<Kind, number>>({ ev: 0.6, tint: 28, wb: 6550 });
  const [hold, setHold] = useState(false);

  const dirty = (Object.keys(DEFAULTS) as Kind[]).some((k) => v[k] !== DEFAULTS[k]);
  const set = (k: Kind, n: number) => setV((p) => ({ ...p, [k]: n }));

  const rows: {
    k: Kind;
    label: string;
    min: number;
    max: number;
    step: number;
    read: string;
    track: string;
    ticks?: boolean;
    icon: "reset" | "wheel" | "wand";
  }[] = [
    { k: "ev", label: "Exposure", min: -3, max: 3, step: 0.1, read: `${v.ev >= 0 ? "+" : "\u2212"}${Math.abs(v.ev).toFixed(1)} EV`, track: "", ticks: true, icon: "reset" },
    { k: "tint", label: "Tint", min: -180, max: 180, step: 1, read: `${Math.round(v.tint)}\u00b0`, track: "linear-gradient(90deg,#e8554a,#e8a23a,#d6e03a,#3ddc7a,#3acfe0,#4a6be8,#c43ae0,#e83a8a)", icon: "wheel" },
    { k: "wb", label: "White balance", min: 2000, max: 10000, step: 50, read: `${Math.round(v.wb).toLocaleString()} K`, track: "linear-gradient(90deg,#6aa4ee,#cfd9ea,#f4efe4,#f3c27a)", icon: "wand" },
  ];

  const ev = hold ? 0 : v.ev;
  const tint = hold ? 0 : v.tint;
  const wb = hold ? 5500 : v.wb;
  const warm = (wb - 5500) / 4500;
  const filter = `brightness(${Math.pow(2, ev * 0.6).toFixed(3)}) hue-rotate(${(tint * 0.25).toFixed(1)}deg) sepia(${Math.abs(warm * 0.35).toFixed(2)}) saturate(${(1 + warm * 0.15).toFixed(2)})`;

  return (
    <div
      style={{
        width: 380,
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
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
          <circle cx="16" cy="7" r="2" />
          <circle cx="8" cy="17" r="2" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Adjust</span>
        <button
          aria-label="Reset all adjustments"
          disabled={!dirty}
          onClick={() => setV({ ev: 0, tint: 0, wb: 5500 })}
          style={{
            marginLeft: "auto",
            border: `1px solid ${t.line}`,
            borderRadius: 7,
            padding: "3px 9px",
            font: "inherit",
            fontSize: 9.5,
            cursor: dirty ? "pointer" : "default",
            background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)",
            color: dirty ? t.ink : t.muted,
            opacity: dirty ? 1 : 0.6,
          }}
        >
          Reset
        </button>
      </div>

      <div style={{ display: "flex", gap: 14, marginTop: 14, position: "relative" }}>
        <div style={{ flex: "1 1 0", minWidth: 0, display: "flex", flexDirection: "column", gap: 14 }}>
          {rows.map((r) => (
            <div key={r.k}>
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
                <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", textTransform: "uppercase", color: t.muted }}>{r.label}</span>
                <span style={{ fontFamily: MONO, fontVariantNumeric: "tabular-nums", fontSize: 12.5, fontWeight: 600, color: t.ink }}>{r.read}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6 }}>
                <Slider
                  t={t}
                  value={v[r.k]}
                  min={r.min}
                  max={r.max}
                  step={r.step}
                  track={r.track}
                  ticks={r.ticks}
                  label={r.label}
                  onChange={(n) => set(r.k, n)}
                />
                <button
                  aria-label={r.icon === "reset" ? "Reset exposure" : r.icon === "wheel" ? "Reset tint" : "Auto white balance"}
                  onClick={() => set(r.k, r.icon === "wand" ? 5200 : DEFAULTS[r.k])}
                  style={{
                    flex: "none",
                    width: 24,
                    height: 24,
                    borderRadius: 7,
                    border: `1px solid ${t.line}`,
                    background: t.raised,
                    color: t.ink2,
                    display: "grid",
                    placeItems: "center",
                    cursor: "pointer",
                    padding: 0,
                  }}
                >
                  {r.icon === "reset" && (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                      <path d="M3 3v5h5" />
                    </svg>
                  )}
                  {r.icon === "wheel" && (
                    <span style={{ width: 13, height: 13, borderRadius: "50%", background: "conic-gradient(#e8554a,#e8c23a,#3ddc7a,#3acfe0,#4a6be8,#c43ae0,#e8554a)" }} />
                  )}
                  {r.icon === "wand" && (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="M15 4l5 5L9 20l-5-5z" />
                      <path d="M5 3v3M3.5 4.5h3M19 15v3M17.5 16.5h3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>

        <div style={{ position: "relative", flex: "none", width: 138, height: 150, borderRadius: 12, overflow: "hidden", border: `1px solid ${t.line}`, background: t.sunken }}>
          <svg width="138" height="150" viewBox="0 0 138 150" style={{ display: "block", filter, transition: "filter .12s ease" }} role="img" aria-label="Photo preview">
            <defs>
              <linearGradient id="es-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={t.A(42, 28)} />
                <stop offset="0.6" stopColor={t.A(72, 55)} />
                <stop offset="1" stopColor={t.A(80, 75)} />
              </linearGradient>
              <radialGradient id="es-sun" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0" stopColor={t.A(92, 90)} />
                <stop offset="1" stopColor={t.A(80, 80)} stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="138" height="150" fill="url(#es-sky)" />
            <circle cx="92" cy="86" r="30" fill="url(#es-sun)" />
            <polygon points="0,90 24,52 44,76 62,60 84,86 110,70 138,92 138,100 0,100" fill={t.A(34, 22)} />
            <polygon points="0,98 30,76 56,94 88,80 138,98 138,104 0,104" fill={t.A(28, 20)} />
            <rect y="100" width="138" height="50" fill={t.A(66, 62)} />
            <rect y="124" width="138" height="26" fill={t.A(26, 18)} opacity="0.55" />
            {[0, 1, 2].map((i) => (
              <rect key={i} x={88 - (3 - i) * 5} y={108 + i * 5} width={(3 - i) * 10 + 4} height="1.6" rx="0.8" fill={t.A(92, 80)} opacity="0.75" />
            ))}
          </svg>
          <span
            style={{
              position: "absolute",
              top: 7,
              left: 7,
              padding: "2px 7px",
              borderRadius: 6,
              background: "rgba(0,0,0,0.5)",
              color: "#f5f5f4",
              fontSize: 9,
              fontWeight: 600,
            }}
          >
            {hold ? "Original" : "Preview"}
          </span>
          <button
            aria-label="Hold to compare with original"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              setHold(true);
            }}
            onPointerUp={() => setHold(false)}
            onPointerCancel={() => setHold(false)}
            onKeyDown={(e) => (e.key === " " || e.key === "Enter") && setHold(true)}
            onKeyUp={() => setHold(false)}
            style={{
              position: "absolute",
              right: 6,
              bottom: 6,
              display: "flex",
              alignItems: "center",
              gap: 4,
              border: 0,
              borderRadius: 7,
              padding: "4px 7px",
              background: hold ? t.accent : "rgba(0,0,0,0.55)",
              color: hold ? "#0a0a0a" : "#f5f5f4",
              font: "inherit",
              fontSize: 9,
              fontWeight: 600,
              cursor: "pointer",
              touchAction: "none",
              boxShadow: hold ? t.accentGlow : "none",
            }}
          >
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
              <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            Hold to compare
          </button>
        </div>
      </div>
    </div>
  );
}

function Slider({
  t,
  value,
  min,
  max,
  step,
  track,
  ticks,
  label,
  onChange,
}: {
  t: ReturnType<typeof kit>;
  value: number;
  min: number;
  max: number;
  step: number;
  track: string;
  ticks?: boolean;
  label: string;
  onChange: (n: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const span = max - min || 1;
  const f = clamp((value - min) / span);
  const snap = (n: number) => clamp(Math.round(n / step) * step, min, max);

  const move = (e: PE<HTMLDivElement>) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    onChange(snap(min + clamp((e.clientX - r.left) / (r.width || 1)) * span));
  };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    onChange(snap(value + d * step * (e.shiftKey ? 5 : 1)));
  };

  const zero = clamp((0 - min) / span);
  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      onKeyDown={key}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e);
      }}
      onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && move(e)}
      style={{ position: "relative", flex: 1, height: 22, cursor: "pointer", touchAction: "none", outline: "none" }}
    >
      {ticks ? (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 7, height: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            {Array.from({ length: 31 }).map((_, i) => (
              <span key={i} style={{ width: 1, height: i % 5 === 0 ? 8 : 5, background: t.lineStrong }} />
            ))}
          </div>
          <div
            style={{
              position: "absolute",
              top: 8,
              height: 6,
              borderRadius: 3,
              left: `${Math.min(f, zero) * 100}%`,
              width: `${Math.abs(f - zero) * 100}%`,
              background: t.accent,
              opacity: 0.7,
            }}
          />
        </>
      ) : (
        <div style={{ position: "absolute", left: 0, right: 0, top: 8, height: 6, borderRadius: 3, background: track }} />
      )}
      <div
        style={{
          position: "absolute",
          top: 3,
          left: `calc(${f * 100}% - ${f * 16}px)`,
          width: 16,
          height: 16,
          borderRadius: "50%",
          background: ticks ? "#ffffff" : "#ffffff",
          border: ticks ? "0" : `3px solid ${t.accent}`,
          boxSizing: "border-box",
          boxShadow: "0 1px 4px rgba(0,0,0,0.5)",
        }}
      />
    </div>
  );
}
