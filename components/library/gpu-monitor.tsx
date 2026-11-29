"use client";

// GPU Monitor — single file, no dependencies besides React 18+.
// Copy this file into your app as components/gpu-monitor.tsx and render <GpuMonitor />.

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

const GPUS = [
  { id: 0, load: 92, temp: 76, mem: 62, series: [18, 22, 28, 34, 48, 62, 74, 80, 78, 82, 76, 84] },
  { id: 1, load: 93, temp: 81, mem: 71, series: [22, 30, 40, 55, 68, 78, 86, 90, 88, 92, 89, 93] },
  { id: 2, load: 92, temp: 78, mem: 64, series: [16, 24, 36, 50, 66, 72, 80, 84, 82, 86, 83, 88] },
  { id: 3, load: 61, temp: 76, mem: 40, series: [12, 14, 18, 22, 30, 36, 42, 48, 44, 50, 46, 52] },
];

export default function GpuMonitor({
  theme = "dark",
  accent = { h: 14, s: 0.73, v: 0.94 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [sel, setSel] = useState(1);
  const [stopped, setStopped] = useState(false);
  const gpu = GPUS[sel] ?? GPUS[0];
  const loads = stopped ? GPUS.map(() => 0) : GPUS.map((g) => g.load);
  const avg = Math.round(loads.reduce((a, b) => a + b, 0) / (loads.length || 1));
  const series = stopped ? gpu.series.map(() => 4) : gpu.series;
  const max = Math.max(...series) || 1;
  const w = 300;
  const h = 72;
  const pts = series.map((v, i) => {
    const x = (i / (series.length - 1 || 1)) * w;
    const y = h - (v / max) * (h - 8) - 2;
    return [x, y] as const;
  });
  const line = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const area = `${line} L ${w},${h} L 0,${h} Z`;

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 15,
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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 70% at 50% 110%, ${t.accent}20, transparent 55%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
          <rect x="3" y="7" width="18" height="10" rx="2" />
          <rect x="7" y="10" width="4" height="4" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em", fontFamily: MONO }}>gpu-node-03</span>
        <span style={{ marginLeft: "auto", fontSize: 11, fontWeight: 650, color: stopped ? t.muted : t.dark ? "#2a1008" : "#fff", background: stopped ? t.raised : t.accent, borderRadius: 999, padding: "3px 8px", boxShadow: stopped ? "none" : t.accentGlow }}>
          {stopped ? "Idle" : "Training"}
        </span>
      </div>

      <div style={{ position: "relative", marginTop: 10, display: "flex", alignItems: "baseline", gap: 8 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{avg}%</span>
        <span style={{ fontSize: 12, color: t.ink2 }}>average load</span>
      </div>
      <div style={{ position: "relative", fontSize: 11, color: t.muted }}>4 × H-class · {stopped ? "0 W" : "1,389 W"}</div>

      <div style={{ position: "relative", marginTop: 10, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6 }}>
        {GPUS.map((g) => {
          const load = stopped ? 0 : g.load;
          const hot = g.id === sel && !stopped && load >= 90;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => setSel(g.id)}
              style={{
                border: `1px solid ${sel === g.id ? t.lineStrong : "transparent"}`,
                background: t.sunken,
                borderRadius: 12,
                padding: "6px 0 8px",
                cursor: "pointer",
                color: t.ink,
              }}
            >
              <Gauge value={load} color={t.accent} track={t.raised} glow={hot} />
              <div style={{ fontFamily: MONO, fontSize: 9, color: t.muted }}>GPU {g.id}</div>
              <div style={{ fontSize: 11, color: g.temp >= 80 && !stopped ? t.bad : t.ink2 }}>{stopped ? "—" : `${g.temp}°`}</div>
            </button>
          );
        })}
      </div>

      <div style={{ position: "relative", marginTop: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 9, letterSpacing: "0.08em", color: t.muted }}>
          <span>GPU {gpu.id} MEMORY</span>
          <span style={{ color: t.ink }}>{stopped ? 0 : gpu.mem} / 80 GB</span>
        </div>
        <div style={{ marginTop: 6, height: 6, borderRadius: 3, background: t.raised }}>
          <div style={{ width: `${stopped ? 0 : (gpu.mem / 80) * 100}%`, height: "100%", borderRadius: 3, background: t.accent, boxShadow: t.accentGlow }} />
        </div>
      </div>

      <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ position: "relative", marginTop: 10 }} role="img" aria-label="Load over time">
        <path d={area} fill={t.accent} opacity="0.28" />
        <path d={line} fill="none" stroke={t.accent} strokeWidth="1.8" />
      </svg>
      <div style={{ position: "relative", display: "flex", justifyContent: "space-between", fontSize: 10, color: t.muted }}>
        <span>Earlier</span>
        <span>Load %</span>
        <span>Now</span>
      </div>

      <button
        type="button"
        onClick={() => setStopped((v) => !v)}
        style={{
          position: "relative",
          marginTop: 10,
          width: "100%",
          height: 34,
          borderRadius: 10,
          border: `1px solid ${t.lineStrong}`,
          background: t.raised,
          color: t.ink,
          font: "inherit",
          fontSize: 12.5,
          cursor: "pointer",
        }}
      >
        {stopped ? "Start job" : "■  Stop job"}
      </button>
    </div>
  );
}

function Gauge({ value, color, track, glow }: { value: number; color: string; track: string; glow: boolean }) {
  const r = 18;
  const c = 2 * Math.PI * r;
  const len = (Math.min(100, value) / 100) * c;
  return (
    <svg width="54" height="54" viewBox="0 0 54 54" aria-hidden>
      <circle cx="27" cy="27" r={r} fill="none" stroke={track} strokeWidth="4" />
      <circle
        cx="27"
        cy="27"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="4"
        strokeDasharray={`${len} ${c - len}`}
        strokeLinecap="round"
        transform="rotate(-90 27 27)"
        opacity={value > 80 ? 1 : 0.55}
        style={{ filter: glow ? `drop-shadow(0 0 5px ${color})` : undefined }}
      />
      <text x="27" y="31" textAnchor="middle" fill="currentColor" fontSize="13" fontWeight="700" fontFamily={SANS}>
        {value}
      </text>
    </svg>
  );
}
