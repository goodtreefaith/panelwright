"use client";

// Range Slider — single file, no dependencies besides React 18+.
// Copy this file into your app as components/range-slider.tsx and render <RangeSlider />.

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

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
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';
const BINS = [28, 42, 55, 70, 84, 71, 89, 103, 112, 104, 88, 78, 70, 62, 56, 52, 54, 60, 56, 46, 40, 34, 30, 26, 24, 22, 70, 58, 48, 40, 34, 28, 24, 20, 16, 14, 12, 10, 8, 6];
const TOTAL = BINS.reduce((a, b) => a + b, 0);
const DOMAIN = 1000;
const GAP = 15;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

const PRESETS = [
  { id: "under", label: "Under $250", min: 0, max: 250 },
  { id: "mid", label: "$250–$500", min: 250, max: 500 },
  { id: "high", label: "$500+", min: 500, max: 1000 },
  { id: "any", label: "Any price", min: 0, max: 1000 },
];

function stays(min: number, max: number) {
  return BINS.reduce((sum, n, i) => {
    const c = (i + 0.5) * (DOMAIN / (BINS.length || 1));
    return c >= min && c <= max ? sum + n : sum;
  }, 0);
}

export default function RangeSlider({
  theme = "dark",
  accent = { h: 147, s: 0.74, v: 0.84 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const shade = (l: number) => `hsl(${accent.h} ${accent.s * 100}% ${l}%)`;
  const [min, setMin] = useState(120);
  const [max, setMax] = useState(640);
  const track = useRef<HTMLDivElement>(null);
  const which = useRef<"min" | "max">("min");

  const count = stays(min, max);
  const peak = Math.max(...BINS) || 1;
  const minPct = (min / DOMAIN) * 100;
  const maxPct = (max / DOMAIN) * 100;

  const priceAt = (clientX: number) => {
    const r = track.current?.getBoundingClientRect();
    if (!r) return min;
    const f = clamp((clientX - r.left) / (r.width || 1), 0, 1);
    return Math.round((f * DOMAIN) / 5) * 5;
  };
  const apply = (price: number, hand: "min" | "max") => {
    if (hand === "min") setMin(clamp(price, 0, max - GAP));
    else setMax(clamp(price, min + GAP, DOMAIN));
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    const p = priceAt(e.clientX);
    which.current = Math.abs(p - min) <= Math.abs(p - max) ? "min" : "max";
    e.currentTarget.setPointerCapture(e.pointerId);
    apply(p, which.current);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    apply(priceAt(e.clientX), which.current);
  };
  const key = (hand: "min" | "max") => (e: KeyboardEvent<HTMLDivElement>) => {
    const dir = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const step = e.shiftKey ? 50 : 10;
    apply((hand === "min" ? min : max) + dir * step, hand);
  };
  const parse = (raw: string, hand: "min" | "max") => {
    const n = Number(raw.replace(/[^0-9]/g, ""));
    if (!Number.isFinite(n)) return;
    apply(n, hand);
  };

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

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinejoin="round" aria-hidden>
          <path d="M4 8h16M7 8v8m5-8v12m5-12v6" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Price</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          ${min.toLocaleString()} – ${max.toLocaleString()}
        </span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 8, marginTop: 12 }}>
        <span style={{ fontSize: 28, fontWeight: 640, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{count.toLocaleString()}</span>
        <span style={{ fontSize: 12, color: t.ink2 }}>of {TOTAL.toLocaleString()} stays</span>
      </div>

      <div style={{ position: "relative", height: 86, marginTop: 8 }}>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 62 }}>
          {BINS.map((n, i) => {
            const c = (i + 0.5) * (DOMAIN / (BINS.length || 1));
            const hot = c >= min && c <= max;
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: Math.max(3, (n / peak) * 62),
                  borderRadius: "2px 2px 0 0",
                  background: hot ? `linear-gradient(to top, ${shade(t.dark ? 42 : 40)}, ${shade(t.dark ? 66 : 48)})` : t.dark ? "#3a3a3a" : "#d9d9d6",
                }}
              />
            );
          })}
        </div>
        <div
          ref={track}
          onPointerDown={down}
          onPointerMove={move}
          style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 28, cursor: "pointer", touchAction: "none" }}
        >
          <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: 2, height: 8, backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 6px)`, opacity: 0.7 }} />
          <div style={{ position: "absolute", left: `${minPct}%`, width: `${Math.max(0, maxPct - minPct)}%`, bottom: 10, height: 4, borderRadius: 2, background: t.accent, boxShadow: t.accentGlow }} />
          {(["min", "max"] as const).map((hand) => (
            <div
              key={hand}
              role="slider"
              tabIndex={0}
              aria-label={hand === "min" ? "Minimum price" : "Maximum price"}
              aria-valuemin={hand === "min" ? 0 : min + GAP}
              aria-valuemax={hand === "min" ? max - GAP : DOMAIN}
              aria-valuenow={hand === "min" ? min : max}
              onKeyDown={key(hand)}
              style={{
                position: "absolute",
                left: `calc(${hand === "min" ? minPct : maxPct}% - 7px)`,
                bottom: 4,
                width: 14,
                height: 14,
                borderRadius: "50%",
                background: "#fff",
                boxShadow: `0 0 0 3px ${t.accent}, ${t.accentGlow}`,
                outline: "none",
              }}
            />
          ))}
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
        <PriceField label="MIN" value={min} ariaLabel="Minimum price" onChange={(v) => parse(v, "min")} t={t} />
        <span style={{ color: t.muted }}>–</span>
        <PriceField label="MAX" value={max} ariaLabel="Maximum price" onChange={(v) => parse(v, "max")} t={t} />
      </div>

      <div style={{ position: "relative", display: "flex", gap: 6, marginTop: 12, flexWrap: "wrap" }}>
        {PRESETS.map((p) => {
          const on = min === p.min && max === p.max;
          return (
            <button
              key={p.id}
              type="button"
              aria-label={p.label}
              aria-pressed={on}
              onClick={() => {
                setMin(p.min);
                setMax(p.max);
              }}
              style={{
                borderRadius: 999,
                border: `1px solid ${on ? t.accent : t.line}`,
                background: on ? t.accentSoft : "transparent",
                color: on ? t.accent : t.ink2,
                font: "inherit",
                fontSize: 10.5,
                padding: "4px 9px",
                cursor: "pointer",
              }}
            >
              {p.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function PriceField({
  label,
  value,
  ariaLabel,
  onChange,
  t,
}: {
  label: string;
  value: number;
  ariaLabel: string;
  onChange: (v: string) => void;
  t: ReturnType<typeof kit>;
}) {
  return (
    <label style={{ flex: 1, background: t.sunken, border: `1px solid ${t.line}`, borderRadius: 12, padding: "7px 10px", boxSizing: "border-box" }}>
      <span style={{ display: "block", fontFamily: MONO, fontSize: 9, letterSpacing: "0.12em", color: t.muted }}>{label}</span>
      <span style={{ display: "flex", alignItems: "baseline", gap: 1, marginTop: 2 }}>
        <span style={{ color: t.muted, fontSize: 13 }}>$</span>
        <input
          aria-label={ariaLabel}
          inputMode="numeric"
          value={String(value)}
          onChange={(e) => onChange(e.target.value)}
          style={{
            width: "100%",
            border: 0,
            outline: "none",
            background: "transparent",
            color: t.ink,
            fontFamily: SANS,
            fontSize: 18,
            fontWeight: 650,
            letterSpacing: "-0.03em",
            padding: 0,
            fontVariantNumeric: "tabular-nums",
          }}
        />
      </span>
    </label>
  );
}
