"use client";

// Session Histogram — single file, no dependencies besides React 18+.
// Copy this file into your app as components/session-histogram.tsx and render <SessionHistogram />.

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

const BINS = [
  486, 1801, 3438, 2899, 1966, 1368, 1067, 928, 862, 820, 790, 751, 707, 658, 603, 544, 484, 424,
  365, 310, 259, 213, 172, 138, 108, 83, 63, 48, 35, 25, 18,
];

function medianOf(bins: number[]) {
  const total = bins.reduce((a, b) => a + b, 0) || 1;
  const half = total / 2;
  let acc = 0;
  for (let i = 0; i < bins.length; i++) {
    const bin = bins[i] ?? 0;
    if (acc + bin >= half) return i + (half - acc) / (bin || 1);
    acc += bin;
  }
  return bins.length - 1;
}

export default function SessionHistogram({
  theme = "dark",
  accent = { h: 40, s: 0.83, v: 0.98 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [lo, setLo] = useState(2);
  const [hi, setHi] = useState(9);
  const [drag, setDrag] = useState<"lo" | "hi" | null>(null);

  const total = BINS.reduce((a, b) => a + b, 0);
  const inBrush = BINS.reduce((a, b, i) => a + (i >= lo && i <= hi ? b : 0), 0);
  const share = inBrush / (total || 1);
  const median = medianOf(BINS);
  const max = Math.max(...BINS, 1);
  const chartH = 92;
  const last = BINS.length - 1;

  function indexFrom(clientX: number, rect: DOMRect) {
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / (rect.width || 1)));
    return Math.round(ratio * last);
  }

  function onMove(clientX: number, rect: DOMRect) {
    if (!drag) return;
    const idx = indexFrom(clientX, rect);
    if (drag === "lo") setLo(Math.max(0, Math.min(idx, hi - 1)));
    else setHi(Math.min(last, Math.max(idx, lo + 1)));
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
          <circle cx="12" cy="12" r="8" />
          <path d="M12 8v5l3 2" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Session duration</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
          MEDIAN {median.toFixed(1)} MIN
        </span>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 8, marginTop: 12 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          {(share * 100).toFixed(1)}%
        </span>
        <span style={{ fontSize: 13, color: t.ink2 }}>
          last {lo} to {hi === last ? "30+" : hi} min
        </span>
      </div>
      <div style={{ position: "relative", marginTop: 3, fontSize: 11.5, color: t.muted }}>
        {inBrush.toLocaleString()} of {total.toLocaleString()} sessions
      </div>

      <div
        role="slider"
        tabIndex={0}
        aria-label="Session length brush"
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={lo}
        aria-valuetext={`${lo} to ${hi} minutes`}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            if (e.shiftKey) setHi((v) => Math.max(lo + 1, v - 1));
            else setLo((v) => Math.max(0, v - 1));
          }
          if (e.key === "ArrowRight") {
            e.preventDefault();
            if (e.shiftKey) setHi((v) => Math.min(last, v + 1));
            else setLo((v) => Math.min(hi - 1, v + 1));
          }
        }}
        onPointerDown={(e) => {
          const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
          const idx = indexFrom(e.clientX, rect);
          const next = Math.abs(idx - lo) <= Math.abs(idx - hi) ? "lo" : "hi";
          setDrag(next);
          (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
          if (next === "lo") setLo(Math.max(0, Math.min(idx, hi - 1)));
          else setHi(Math.min(last, Math.max(idx, lo + 1)));
        }}
        onPointerMove={(e) => {
          if (!drag) return;
          onMove(e.clientX, (e.currentTarget as HTMLDivElement).getBoundingClientRect());
        }}
        onPointerUp={() => setDrag(null)}
        style={{ position: "relative", marginTop: 16, height: chartH + 8, outline: "none", cursor: "ew-resize", touchAction: "none" }}
      >
        <div
          aria-hidden
          style={{
            position: "absolute",
            left: `${(lo / BINS.length) * 100}%`,
            width: `${((hi - lo + 1) / BINS.length) * 100}%`,
            top: 0,
            bottom: 8,
            border: `1.5px solid ${t.accent}`,
            borderRadius: 8,
            boxShadow: t.accentGlow,
            pointerEvents: "none",
          }}
        />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: chartH, display: "flex", alignItems: "flex-end", gap: 2 }}>
          {BINS.map((v, i) => {
            const inside = i >= lo && i <= hi;
            const h = Math.max(3, (v / max) * (chartH - 10));
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: h,
                  borderRadius: 2,
                  background: t.accent,
                  opacity: inside ? 1 : 0.28,
                  boxShadow: inside && v === max ? t.accentGlow : "none",
                }}
              />
            );
          })}
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", marginTop: 6, fontFamily: MONO, fontSize: 9, color: t.muted }}>
        <span>0 MIN</span>
        <span>10 MIN</span>
        <span>20 MIN</span>
        <span>30 MIN+</span>
      </div>
    </div>
  );
}
