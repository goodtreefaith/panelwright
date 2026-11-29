"use client";

// Ridgeline — single file, no dependencies besides React 18+.
// Copy this file into your app as components/ridgeline.tsx and render <Ridgeline />.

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

const RIDGES = [
  { name: "Jan", mu: 1.78, sigma: 0.56, tail: 0.32, tailAt: 2.45 },
  { name: "Feb", mu: 1.62, sigma: 0.5, tail: 0.28, tailAt: 2.35 },
  { name: "Mar", mu: 1.48, sigma: 0.46, tail: 0.22, tailAt: 2.25 },
  { name: "Apr", mu: 1.34, sigma: 0.42, tail: 0.2, tailAt: 2.15 },
  { name: "May", mu: 1.16, sigma: 0.38, tail: 0.28, tailAt: 2.05 },
  { name: "Jun", mu: 1.02, sigma: 0.32, tail: 0.48, tailAt: 1.95 },
  { name: "Jul", mu: 0.9, sigma: 0.28, tail: 0.55, tailAt: 1.85 },
  { name: "Aug", mu: 0.79, sigma: 0.22, tail: 0.42, tailAt: 1.65 },
];

const X0 = 0.15;
const X1 = 3.65;
const SAMPLES = 72;

function gauss(x: number, mu: number, s: number) {
  const z = (x - mu) / (s || 1);
  return Math.exp(-0.5 * z * z);
}

function density(x: number, r: (typeof RIDGES)[number]) {
  return gauss(x, r.mu, r.sigma) + r.tail * gauss(x, r.tailAt, r.sigma * 1.35);
}

export default function Ridgeline({
  theme = "dark",
  accent = { h: 224, s: 0.67, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100) => `hsl(${accent.h} ${s}% ${l}%)`;
  const [overlap, setOverlap] = useState(1.8);

  const step = 16;
  const amp = step * overlap;
  const plotL = 36;
  const plotW = 280;
  const top = amp + 4;
  const height = top + (RIDGES.length - 1) * step + 8;
  const xs = Array.from({ length: SAMPLES }, (_, i) => X0 + (i / (SAMPLES - 1)) * (X1 - X0));

  const curves = RIDGES.map((r) => {
    const raw = xs.map((x) => density(x, r));
    const peak = Math.max(...raw) || 1;
    return raw.map((v) => v / peak);
  });

  const yBase = (i: number) => top + i * step;
  const xOf = (sec: number) => plotL + ((sec - X0) / (X1 - X0 || 1)) * plotW;

  const seek = (clientX: number, el: HTMLDivElement) => {
    const rec = el.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (clientX - rec.left) / (rec.width || 1)));
    const next = 1 + p * 1.4;
    setOverlap(Math.round(next * 10) / 10);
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
          <path d="M2 16c2.2-5 3.2-5 5.2 0s3 2.2 5.4-4 3.2-6 5.4-1.2S20.6 16 22 13" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Page load time</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>JAN – AUG</span>
      </div>

      <div style={{ position: "relative", marginTop: 12, display: "flex", alignItems: "baseline", gap: 6 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>0.95</span>
        <span style={{ fontSize: 12.5, color: t.ink2 }}>s median · Aug</span>
      </div>
      <div style={{ position: "relative", marginTop: 3, fontSize: 11, color: t.ok }}>−0.72 s since Jan · peak at 0.79 s</div>

      <svg width="100%" viewBox={`0 0 328 ${height}`} style={{ display: "block", marginTop: 6 }} role="img" aria-label="Ridgeline of page load time, January through August">
        {curves.map((curve, i) => {
          const base = yBase(i);
          const last = RIDGES.length - 1;
          const topPts = curve.map((v, k) => `${xOf(xs[k]).toFixed(1)},${(base - v * amp).toFixed(1)}`);
          const d = `M ${xOf(xs[0]).toFixed(1)} ${base} L ${topPts.join(" L ")} L ${xOf(xs[xs.length - 1]).toFixed(1)} ${base} Z`;
          const line = `M ${topPts.join(" L ")}`;
          const isFront = i === last;
          return (
            <g key={RIDGES[i].name}>
              <path d={d} fill={isFront ? t.accent : A(t.dark ? 40 : 46)} opacity={isFront ? 0.95 : 0.22 + i * 0.06} style={{ filter: isFront ? `drop-shadow(0 0 8px ${t.accent}88)` : undefined }} />
              <path d={line} fill="none" stroke={isFront ? t.accent : A(t.dark ? 58 : 40)} strokeWidth={isFront ? 1.4 : 1} opacity={isFront ? 1 : 0.55} />
              <text x={30} y={base} textAnchor="end" dominantBaseline="middle" fontSize="10" fontFamily={SANS} fill={isFront ? t.ink : t.ink2}>
                {RIDGES[i].name}
              </text>
            </g>
          );
        })}
      </svg>
      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", marginLeft: 46, marginRight: 8, fontFamily: MONO, fontSize: 9, color: t.muted }}>
        <span>1 s</span>
        <span>2 s</span>
        <span>3 s</span>
      </div>

      <div style={{ position: "relative", marginTop: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
          <span style={{ fontSize: 11.5, color: t.ink2 }}>Overlap</span>
          <span style={{ fontFamily: MONO, fontSize: 12, color: t.ink, fontVariantNumeric: "tabular-nums" }}>{overlap.toFixed(1)}×</span>
        </div>
        <div
          role="slider"
          aria-label="Overlap"
          aria-valuemin={1}
          aria-valuemax={2.4}
          aria-valuenow={overlap}
          tabIndex={0}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); seek(e.clientX, e.currentTarget); }}
          onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) seek(e.clientX, e.currentTarget); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") setOverlap((v) => Math.min(2.4, Math.round((v + 0.1) * 10) / 10));
            if (e.key === "ArrowLeft") setOverlap((v) => Math.max(1, Math.round((v - 0.1) * 10) / 10));
          }}
          style={{ position: "relative", height: 22, cursor: "pointer", touchAction: "none" }}
        >
          <div style={{ position: "absolute", left: 0, right: 0, top: 9, height: 4, borderRadius: 2, background: t.raised }} />
          <div style={{ position: "absolute", left: 0, top: 9, height: 4, width: `${((overlap - 1) / 1.4) * 100}%`, borderRadius: 2, background: t.accent, boxShadow: t.accentGlow }} />
          <div style={{ position: "absolute", top: 6, bottom: 6, left: `${((overlap - 1) / 1.4) * 100}%`, right: 0, backgroundImage: `repeating-linear-gradient(90deg, ${t.lineStrong} 0 1px, transparent 1px 4px)` }} />
          <div style={{ position: "absolute", top: 4, left: `calc(${((overlap - 1) / 1.4) * 100}% - 7px)`, width: 14, height: 14, borderRadius: 99, background: "#f5f5f4", boxShadow: `0 0 0 3px ${t.bg}` }} />
        </div>
      </div>
    </div>
  );
}
