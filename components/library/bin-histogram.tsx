"use client";

// Bin Histogram — single file, no dependencies besides React 18+.
// Copy this file into your app as components/bin-histogram.tsx and render <BinHistogram />.

import { useMemo, useState } from "react";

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

function mulberry32(seed: number) {
  let s = seed;
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeSamples(seed: number) {
  const rand = mulberry32(seed);
  const raw: number[] = [];
  for (let i = 0; i < 400; i++) {
    const u = Math.max(1e-9, rand());
    const v = rand();
    raw.push(Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v));
  }
  const m = raw.reduce((a, b) => a + b, 0) / raw.length;
  const sd = Math.sqrt(raw.reduce((a, b) => a + (b - m) ** 2, 0) / raw.length) || 1;
  return raw.map((z) => Math.min(100, Math.max(0, ((z - m) / sd) * 13 + 51.7)));
}

const BIN_MIN = 8;
const BIN_MAX = 32;

export default function BinHistogram({
  theme = "dark",
  accent = { h: 40, s: 0.84, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [bins, setBins] = useState(16);
  const [fit, setFit] = useState(true);
  const [seed, setSeed] = useState(11);
  const [hover, setHover] = useState<number | null>(null);

  const samples = useMemo(() => makeSamples(seed), [seed]);
  const mean = samples.reduce((a, b) => a + b, 0) / (samples.length || 1);
  const variance = samples.reduce((a, b) => a + (b - mean) ** 2, 0) / (samples.length || 1);
  const sd = Math.sqrt(variance) || 1;
  const within = Math.round((samples.filter((v) => Math.abs(v - mean) <= sd).length / (samples.length || 1)) * 100);

  const width = 100 / bins;
  const counts = useMemo(() => {
    const c = Array.from({ length: bins }, () => 0);
    for (const v of samples) {
      const i = Math.min(bins - 1, Math.floor(v / width));
      c[i] = (c[i] ?? 0) + 1;
    }
    return c;
  }, [samples, bins, width]);

  const chartH = 118;
  const plotW = 328;
  const curve = useMemo(() => {
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i <= 48; i++) {
      const x = (i / 48) * 100;
      const z = (x - mean) / sd;
      const pdf = Math.exp(-0.5 * z * z) / (sd * Math.sqrt(2 * Math.PI));
      pts.push({ x, y: pdf * samples.length * width });
    }
    return pts;
  }, [mean, sd, samples.length, width]);

  const maxY = Math.max(...counts, ...curve.map((p) => p.y), 1);
  const peak = counts.indexOf(Math.max(...counts));
  const shown = hover ?? peak;

  const setFromPointer = (clientX: number, el: HTMLDivElement) => {
    const rect = el.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (clientX - rect.left) / (rect.width || 1)));
    setBins(BIN_MIN + Math.round(p * (BIN_MAX - BIN_MIN)));
  };

  const xOf = (min: number) => (min / 100) * plotW;
  const curveD = curve
    .map((p, i) => `${i ? "L" : "M"}${xOf(p.x).toFixed(1)},${(chartH - (p.y / maxY) * chartH).toFixed(1)}`)
    .join(" ");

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M4 20h16" />
          <path d="M7 20V11" />
          <path d="M12 20V5" />
          <path d="M17 20v-6" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Session length</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
          <button
            onClick={() => setFit((f) => !f)}
            aria-pressed={fit}
            style={{
              border: `1px solid ${fit ? t.accent : t.line}`,
              background: fit ? t.accentSoft : "transparent",
              color: fit ? t.accent : t.muted,
              borderRadius: 20,
              padding: "3px 8px",
              font: "inherit",
              fontSize: 10.5,
              cursor: "pointer",
            }}
          >
            Fit
          </button>
          <button
            onClick={() => {
              setSeed((s) => s + 1);
              setHover(null);
            }}
            aria-label="Resample"
            style={{
              width: 22,
              height: 22,
              borderRadius: 11,
              border: `1px solid ${t.line}`,
              background: "transparent",
              color: t.ink2,
              display: "grid",
              placeItems: "center",
              cursor: "pointer",
            }}
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M21 12a9 9 0 1 1-2.2-5.8" />
              <path d="M21 4v5h-5" />
            </svg>
          </button>
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", alignItems: "baseline", gap: 6 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          {mean.toFixed(1)}
        </span>
        <span style={{ fontSize: 12, color: t.ink2 }}>min on average</span>
      </div>
      <div style={{ fontFamily: MONO, fontSize: 10, color: t.muted, marginTop: 2 }}>
        σ {sd.toFixed(1)} · n {samples.length} · {within}% within ±1σ
      </div>

      <div style={{ position: "relative", marginTop: 8, height: chartH + 28 }} onMouseLeave={() => setHover(null)}>
        <svg width={plotW} height={chartH + 16} style={{ display: "block", overflow: "visible" }} role="img" aria-label="Session length histogram">
          {fit && (
            <rect
              x={xOf(mean - sd)}
              y={0}
              width={Math.max(0, xOf(mean + sd) - xOf(mean - sd))}
              height={chartH}
              fill={t.accent}
              opacity={0.06}
            />
          )}
          {counts.map((c, i) => {
            const h = (c / maxY) * chartH;
            const x = (i / bins) * plotW + 1;
            const w = plotW / bins - 2;
            const hot = i === shown;
            return (
              <rect
                key={i}
                x={x}
                y={chartH - h}
                width={Math.max(1, w)}
                height={h}
                rx={1.5}
                fill={t.accent}
                opacity={hot ? 1 : 0.42 + (c / maxY) * 0.35}
                style={{ filter: hot ? `drop-shadow(0 0 6px ${t.accent}aa)` : "none", cursor: "default" }}
                onMouseEnter={() => setHover(i)}
              />
            );
          })}
          {fit && (
            <path d={curveD} fill="none" stroke={t.dark ? "rgba(255,255,255,0.78)" : "rgba(20,20,20,0.65)"} strokeWidth="1.3" strokeDasharray="3 3" />
          )}
          <line x1={xOf(mean)} x2={xOf(mean)} y1={8} y2={chartH} stroke={t.ink} strokeWidth="1.2" />
          {fit && (
            <>
              <text x={xOf(mean - sd)} y={11} textAnchor="middle" fontSize="8" fontFamily={MONO} fill={t.muted}>-1σ</text>
              <text x={xOf(mean)} y={11} textAnchor="middle" fontSize="8" fontFamily={MONO} fill={t.ink}>μ</text>
              <text x={xOf(mean + sd)} y={11} textAnchor="middle" fontSize="8" fontFamily={MONO} fill={t.muted}>+1σ</text>
            </>
          )}
        </svg>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 9, color: t.muted }}>
          <span>0.0</span>
          <span>50.0</span>
          <span>100 MIN</span>
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 4, fontSize: 10.5, color: t.ink2, minHeight: 16 }}>
        {hover === null
          ? "Hover a bar to read the bin"
          : `${(shown * width).toFixed(0)}–${((shown + 1) * width).toFixed(0)} min · ${counts[shown] ?? 0} sessions`}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8, position: "relative" }}>
        <span style={{ fontSize: 11, color: t.ink2, width: 28 }}>Bins</span>
        <div
          role="slider"
          aria-valuemin={BIN_MIN}
          aria-valuemax={BIN_MAX}
          aria-valuenow={bins}
          aria-label="Bin count"
          tabIndex={0}
          onPointerDown={(e) => {
            (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
            setFromPointer(e.clientX, e.currentTarget);
          }}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) setFromPointer(e.clientX, e.currentTarget);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") setBins((b) => Math.min(BIN_MAX, b + 1));
            if (e.key === "ArrowLeft") setBins((b) => Math.max(BIN_MIN, b - 1));
          }}
          style={{ position: "relative", flex: 1, height: 18, cursor: "pointer", touchAction: "none" }}
        >
          <div style={{ position: "absolute", left: 0, right: 0, top: 8, height: 3, borderRadius: 2, background: t.raised }} />
          <div style={{ position: "absolute", left: 0, top: 8, height: 3, borderRadius: 2, width: `${((bins - BIN_MIN) / (BIN_MAX - BIN_MIN)) * 100}%`, background: t.accent }} />
          <div
            style={{
              position: "absolute",
              top: 3,
              left: `calc(${((bins - BIN_MIN) / (BIN_MAX - BIN_MIN)) * 100}% - 7px)`,
              width: 14,
              height: 14,
              borderRadius: 7,
              background: "#f4f4f2",
              boxShadow: `0 0 0 2px ${t.accent}`,
            }}
          />
        </div>
        <span style={{ fontFamily: MONO, fontSize: 11, color: t.ink, width: 18, textAlign: "right" }}>{bins}</span>
      </div>
    </div>
  );
}
