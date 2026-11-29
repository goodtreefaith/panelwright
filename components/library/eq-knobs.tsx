"use client";

// EQ Knobs — single file, no dependencies besides React 18+.
// Copy this file into your app as components/eq-knobs.tsx and render <EqKnobs />.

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
const RANGE = 12; // ±12 dB
const MIN_DB = -RANGE;
const TRACK_H = 112;

type Band = { label: string; hz: string };
const BANDS: Band[] = [
  { label: "Bass", hz: "80 Hz" },
  { label: "Low mid", hz: "400 Hz" },
  { label: "High mid", hz: "2.5 kHz" },
  { label: "Treble", hz: "10 kHz" },
];

const PRESETS: { name: string; v: number[] }[] = [
  { name: "Flat", v: [0, 0, 0, 0] },
  { name: "Bass boost", v: [7, 3, -1, 0] },
  { name: "Vocal", v: [-3, 2, 5, 2] },
  { name: "Bright", v: [-2, 0, 4, 8] },
];

export default function EqKnobs({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [gains, setGains] = useState<number[]>([4, 1.5, -2, 5]);
  const trackRefs = useRef<(HTMLDivElement | null)[]>([]);
  const active = useRef<number | null>(null);

  const setFromY = (i: number, clientY: number) => {
    const el = trackRefs.current[i];
    if (!el) return;
    const r = el.getBoundingClientRect();
    const f = Math.max(0, Math.min(1, (clientY - r.top) / (r.height || 1)));
    const db = Math.round((RANGE - f * RANGE * 2) * 2) / 2;
    setGains((p) => p.map((g, k) => (k === i ? db : g)));
  };

  const cw = 270;
  const ch = 54;
  const xs = BANDS.map((_, i) => 20 + (i / (BANDS.length - 1)) * (cw - 40));
  const ys = gains.map((g) => ch / 2 - (g / RANGE) * (ch / 2 - 6));
  // Catmull-Rom → cubic bezier for a smooth response curve
  const curve = xs
    .map((x, i) => {
      if (i === 0) return `M ${x} ${ys[i]}`;
      const p0 = i > 1 ? i - 2 : 0;
      const p3 = i < xs.length - 1 ? i + 1 : i;
      const c1x = xs[i - 1] + (x - xs[p0]) / 6;
      const c1y = ys[i - 1] + (ys[i] - ys[p0]) / 6;
      const c2x = x - (xs[p3] - xs[i - 1]) / 6;
      const c2y = ys[i] - (ys[p3] - ys[i - 1]) / 6;
      return `C ${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${x} ${ys[i]}`;
    })
    .join(" ");
  const fmt = (g: number) => `${g > 0 ? "+" : g < 0 ? "−" : ""}${Math.abs(g).toFixed(1)}`;
  const activePreset = PRESETS.findIndex((p) => p.v.every((v, i) => v === gains[i]));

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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Equalizer</div>
        <span style={{ marginLeft: "auto", fontSize: 9.5, color: t.muted, fontFamily: MONO }}>4-band · ±{RANGE} dB</span>
      </div>

      <svg width={cw} height={ch} style={{ display: "block", marginTop: 12, background: t.panel, borderRadius: 8 }}>
        <line x1="0" x2={cw} y1={ch / 2} y2={ch / 2} stroke={t.line} strokeDasharray="3 3" />
        <path d={`${curve} L ${xs[xs.length - 1]} ${ch / 2} L ${xs[0]} ${ch / 2} Z`} fill={t.accent} opacity="0.12" />
        <path d={curve} fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" />
        {xs.map((x, i) => (
          <circle key={i} cx={x} cy={ys[i]} r="3" fill={t.bg} stroke={t.accent} strokeWidth="1.8" />
        ))}
      </svg>

      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12 }}>
        {BANDS.map((b, i) => {
          const pct = (RANGE - gains[i]) / (RANGE * 2);
          const fillTop = Math.min(pct, 0.5) * TRACK_H;
          const fillH = Math.abs(pct - 0.5) * TRACK_H;
          return (
            <div key={b.label} style={{ width: 62, display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ fontFamily: MONO, fontSize: 11, color: gains[i] === 0 ? t.muted : t.ink, fontVariantNumeric: "tabular-nums" }}>{fmt(gains[i])}</div>
              <div
                ref={(el) => {
                  trackRefs.current[i] = el;
                }}
                role="slider"
                aria-label={`${b.label} gain`}
                aria-orientation="vertical"
                aria-valuemin={MIN_DB}
                aria-valuemax={RANGE}
                aria-valuenow={gains[i]}
                tabIndex={0}
                onKeyDown={(e) => {
                  const d = e.key === "ArrowUp" || e.key === "ArrowRight" ? 0.5 : e.key === "ArrowDown" || e.key === "ArrowLeft" ? -0.5 : 0;
                  if (d) setGains((p) => p.map((g, k) => (k === i ? Math.max(-RANGE, Math.min(RANGE, g + d)) : g)));
                }}
                onPointerDown={(e) => {
                  active.current = i;
                  (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
                  setFromY(i, e.clientY);
                }}
                onPointerMove={(e) => active.current === i && setFromY(i, e.clientY)}
                onPointerUp={() => (active.current = null)}
                onPointerCancel={() => (active.current = null)}
                style={{ position: "relative", width: 30, height: TRACK_H, marginTop: 8, cursor: "ns-resize", touchAction: "none", outline: "none" }}
              >
                <div style={{ position: "absolute", left: 13, width: 4, top: 0, bottom: 0, borderRadius: 999, background: t.panel, border: `1px solid ${t.line}`, boxSizing: "border-box" }} />
                {[0, 0.25, 0.5, 0.75, 1].map((p) => (
                  <div key={p} style={{ position: "absolute", left: p === 0.5 ? 5 : 8, width: p === 0.5 ? 20 : 14, top: p * TRACK_H - 0.5, borderTop: `1px solid ${p === 0.5 ? t.muted : t.line}`, pointerEvents: "none" }} />
                ))}
                <div style={{ position: "absolute", left: 13, width: 4, top: fillTop, height: fillH, background: t.accent, borderRadius: 999 }} />
                <div
                  style={{
                    position: "absolute",
                    left: 3,
                    width: 24,
                    height: 14,
                    top: pct * TRACK_H - 7,
                    borderRadius: 5,
                    background: t.bg,
                    border: `2px solid ${t.accent}`,
                    boxSizing: "border-box",
                    boxShadow: "0 1px 4px rgba(0,0,0,.22)",
                    pointerEvents: "none",
                  }}
                />
              </div>
              <div style={{ fontSize: 11, fontWeight: 500, marginTop: 8 }}>{b.label}</div>
              <div style={{ fontSize: 9.5, color: t.muted, fontFamily: MONO }}>{b.hz}</div>
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", gap: 4, marginTop: 14 }}>
        {PRESETS.map((p, i) => (
          <button
            key={p.name}
            aria-label={`Apply ${p.name} preset`}
            onClick={() => setGains(p.v)}
            style={{
              flex: 1,
              padding: "5px 0",
              fontSize: 10,
              borderRadius: 6,
              cursor: "pointer",
              fontFamily: "inherit",
              border: `1px solid ${activePreset === i ? t.accent : t.line}`,
              background: activePreset === i ? t.accent : "transparent",
              color: activePreset === i ? t.bg : t.muted,
              whiteSpace: "nowrap",
            }}
          >
            {p.name}
          </button>
        ))}
      </div>
    </div>
  );
}
