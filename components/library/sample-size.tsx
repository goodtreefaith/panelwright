"use client";

// Sample Size — single file, no dependencies besides React 18+.
// Copy this file into your app as components/sample-size.tsx and render <SampleSize />.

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

const Z_CONF: Record<number, number> = { 90: 1.64485, 95: 1.96, 99: 2.57583 };
const Z_POW: Record<number, number> = { 80: 0.84162123357, 90: 1.28155 };
const VISITORS = 4000;

function erf(x: number) {
  const sign = x < 0 ? -1 : 1;
  const a = Math.abs(x);
  const p = 0.3275911;
  const t = 1 / (1 + p * a);
  const y =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
      t *
      Math.exp(-a * a));
  return sign * y;
}

function phi(z: number) {
  return 0.5 * (1 + erf(z / Math.SQRT2));
}

function perVariant(baseline: number, lift: number, confidence: number, power: number) {
  const p1 = baseline / 100;
  const p2 = p1 * (1 + lift / 100);
  const delta = Math.max(Math.abs(p2 - p1), 1e-6);
  const za = Z_CONF[confidence] ?? 1.96;
  const zb = Z_POW[power] ?? 0.84;
  const variance = p1 * (1 - p1) + p2 * (1 - p2);
  return ((za + zb) ** 2 * variance) / (delta * delta);
}

function powerAt(n: number, baseline: number, lift: number, confidence: number) {
  const p1 = baseline / 100;
  const p2 = p1 * (1 + lift / 100);
  const delta = p2 - p1;
  const za = Z_CONF[confidence] ?? 1.96;
  const se = Math.sqrt((p1 * (1 - p1) + p2 * (1 - p2)) / Math.max(n, 1));
  return Math.max(0, Math.min(1, phi(delta / (se || 1) - za)));
}

function compact(n: number) {
  if (n >= 1000) return `${Math.round(n / 1000)}k`;
  return String(Math.round(n));
}

export default function SampleSize({
  theme = "dark",
  accent = { h: 253, s: 0.56, v: 0.95 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [baseline, setBaseline] = useState(4);
  const [lift, setLift] = useState(10);
  const [confidence, setConfidence] = useState(95);
  const [power, setPower] = useState(80);
  const [variants, setVariants] = useState(2);
  const [hoverN, setHoverN] = useState<number | null>(null);

  const n = perVariant(baseline, lift, confidence, power);
  const total = n * variants;
  const days = Math.max(1, Math.ceil(total / VISITORS));
  const weeks = Math.max(1, Math.round(days / 7));
  const tone = days <= 21 ? t.ok : days <= 45 ? t.warn : t.bad;
  const badge = days <= 21 ? "Good length" : days <= 45 ? "Fair length" : "Long test";
  const nMax = Math.max(n * 2, 1000);
  const w = 328;
  const h = 78;

  const pts = Array.from({ length: 48 }, (_, i) => {
    const sample = (i / 47) * nMax;
    const p = powerAt(Math.max(sample, 1), baseline, lift, confidence);
    return [ (sample / nMax) * w, h - 8 - p * (h - 18) ] as const;
  });
  const path = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const y80 = h - 8 - 0.8 * (h - 18);
  const xN = (Math.min(n, nMax) / nMax) * w;
  const yN = h - 8 - powerAt(n, baseline, lift, confidence) * (h - 18);

  function scrub(clientX: number, rect: DOMRect) {
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / (rect.width || 1)));
    setHoverN(ratio * nMax);
  }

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
          <path d="M9 3h6M10 3v5L5 19a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3L14 8V3" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Test planner</span>
        <span
          style={{
            marginLeft: "auto",
            padding: "3px 8px",
            borderRadius: 99,
            background: `${tone}22`,
            color: tone,
            fontSize: 10.5,
            fontWeight: 650,
          }}
        >
          {badge}
        </span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 6, marginTop: 10 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          {Math.round(n).toLocaleString()}
        </span>
        <span style={{ fontSize: 12, color: t.ink2 }}>per variant</span>
      </div>

      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 10 }}>
        {[
          { k: "TOTAL SAMPLE", v: Math.round(total).toLocaleString() },
          { k: "DURATION", v: `${days} days` },
        ].map((c) => (
          <div key={c.k} style={{ background: t.sunken, border: `1px solid ${t.line}`, borderRadius: 10, padding: "8px 10px" }}>
            <div style={{ fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>{c.k}</div>
            <div style={{ marginTop: 3, fontSize: 16, fontWeight: 640, fontVariantNumeric: "tabular-nums" }}>{c.v}</div>
          </div>
        ))}
      </div>
      <div style={{ position: "relative", marginTop: 8, fontSize: 11.5, color: t.ink2 }}>
        About {weeks} {weeks === 1 ? "week" : "weeks"} at {VISITORS.toLocaleString()} visitors a day.
      </div>

      <svg
        width="100%"
        viewBox={`0 0 ${w} ${h}`}
        style={{ display: "block", marginTop: 8, position: "relative" }}
        role="img"
        aria-label="Power curve by visitors per variant"
        onMouseLeave={() => setHoverN(null)}
        onMouseMove={(e) => scrub(e.clientX, (e.currentTarget as SVGSVGElement).getBoundingClientRect())}
      >
        <text x="0" y="10" fontFamily={MONO} fontSize="8" fill={t.muted} letterSpacing="0.08em">
          {power}% POWER
        </text>
        <line x1="0" x2={w} y1={y80} y2={y80} stroke={t.lineStrong} strokeDasharray="3 3" />
        <path d={path} fill="none" stroke={t.accent} strokeWidth="2" />
        <path d={`${path} L${w},${h} L0,${h} Z`} fill={t.accent} opacity="0.12" />
        <line x1={xN} x2={xN} y1={16} y2={h - 6} stroke={t.ink} strokeWidth="1" opacity="0.7" />
        <circle cx={xN} cy={yN} r="4.5" fill={t.accent} style={{ filter: `drop-shadow(0 0 5px ${t.accent})` }} />
      </svg>
      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 9, color: t.muted }}>
        <span>0</span>
        <span>{compact(n)}</span>
        <span>{compact(nMax)}</span>
      </div>
      <div style={{ position: "relative", marginTop: 4, fontSize: 10.5, color: t.muted, minHeight: 16 }}>
        {hoverN === null
          ? "Chance of detecting the lift, by visitors per variant. Hover to read it."
          : `${Math.round(powerAt(hoverN, baseline, lift, confidence) * 100)}% power at ${compact(hoverN)} visitors`}
      </div>

      <Slider label="Baseline" valueLabel={`${baseline.toFixed(1)}%`} value={baseline} min={0.5} max={20} step={0.1} accent={t.accent} track={t.raised} ticks={t.lineStrong} knob={t.ink} onChange={setBaseline} />
      <Slider label="Min. lift" valueLabel={`+${Math.round(lift)}%`} value={lift} min={2} max={50} step={1} accent={t.accent} track={t.raised} ticks={t.lineStrong} knob={t.ink} onChange={setLift} />

      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1.2fr 0.8fr 0.9fr", gap: 8, marginTop: 12 }}>
        <Seg label="CONFIDENCE" options={[90, 95, 99]} value={confidence} onChange={setConfidence} t={t} />
        <Seg label="POWER" options={[80, 90]} value={power} onChange={setPower} t={t} />
        <Seg label="VARIANTS" options={[2, 3, 4]} value={variants} onChange={setVariants} t={t} />
      </div>
    </div>
  );
}

function Slider({
  label,
  valueLabel,
  value,
  min,
  max,
  step,
  accent,
  track,
  ticks,
  knob,
  onChange,
}: {
  label: string;
  valueLabel: string;
  value: number;
  min: number;
  max: number;
  step: number;
  accent: string;
  track: string;
  ticks: string;
  knob: string;
  onChange: (n: number) => void;
}) {
  const pct = ((value - min) / (max - min || 1)) * 100;
  function pick(clientX: number, rect: DOMRect) {
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / (rect.width || 1)));
    const raw = min + ratio * (max - min);
    const stepped = Math.round(raw / step) * step;
    onChange(Math.min(max, Math.max(min, stepped)));
  }
  return (
    <div style={{ position: "relative", marginTop: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11 }}>
        <span style={{ color: "inherit", opacity: 0.7 }}>{label}</span>
        <span style={{ fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{valueLabel}</span>
      </div>
      <div
        style={{ position: "relative", height: 18, marginTop: 4, cursor: "pointer", touchAction: "none" }}
        onPointerDown={(e) => {
          (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
          pick(e.clientX, (e.currentTarget as HTMLDivElement).getBoundingClientRect());
        }}
        onPointerMove={(e) => {
          if (!(e.currentTarget as HTMLDivElement).hasPointerCapture(e.pointerId)) return;
          pick(e.clientX, (e.currentTarget as HTMLDivElement).getBoundingClientRect());
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 8,
            height: 3,
            borderRadius: 2,
            background: track,
            backgroundImage: `repeating-linear-gradient(90deg, ${ticks} 0 1px, transparent 1px 5px)`,
          }}
        />
        <div style={{ position: "absolute", left: 0, top: 8, height: 3, width: `${pct}%`, borderRadius: 2, background: accent }} />
        <div
          style={{
            position: "absolute",
            left: `${pct}%`,
            top: 3,
            width: 12,
            height: 12,
            marginLeft: -6,
            borderRadius: 99,
            background: knob,
            boxShadow: "0 1px 3px rgba(0,0,0,0.45)",
          }}
        />
      </div>
    </div>
  );
}

function Seg<T extends number>({
  label,
  options,
  value,
  onChange,
  t,
}: {
  label: string;
  options: T[];
  value: T;
  onChange: (v: T) => void;
  t: ReturnType<typeof kit>;
}) {
  return (
    <div>
      <div style={{ fontFamily: MONO, fontSize: 8, letterSpacing: "0.1em", color: t.muted }}>{label}</div>
      <div
        style={{
          display: "flex",
          gap: 1,
          padding: 2,
          marginTop: 4,
          borderRadius: 7,
          background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)",
          border: `1px solid ${t.line}`,
        }}
      >
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            aria-pressed={value === opt}
            onClick={() => onChange(opt)}
            style={{
              flex: 1,
              border: 0,
              borderRadius: 5,
              padding: "3px 0",
              font: "inherit",
              fontSize: 10,
              cursor: "pointer",
              background: value === opt ? t.raised : "transparent",
              color: value === opt ? t.ink : t.muted,
              boxShadow: value === opt ? `0 1px 0 ${t.lineStrong}` : "none",
            }}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}
