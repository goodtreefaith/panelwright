"use client";

// Horizon Chart — single file, no dependencies besides React 18+.
// Copy this file into your app as components/horizon-chart.tsx and render <HorizonChart />.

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

const N = 48;
const SCALE = 81;
const REGIONS = ["us-east", "us-west", "eu-central", "ap-south", "sa-east", "af-south"];

function build(seed: number, amp: number, phase: number, spikeAt?: number, spike = 0, dipAt?: number, dip = 0) {
  return Array.from({ length: N }, (_, i) => {
    const t = i / (N - 1);
    let v =
      Math.sin(t * Math.PI * 2 * 1.3 + phase) * amp * 0.55 +
      Math.sin(t * Math.PI * 4.2 + phase * 1.4 + seed) * amp * 0.28 +
      Math.exp(-((t - 0.58) ** 2) / 0.028) * amp * 0.4;
    if (spikeAt !== undefined) v += spike * Math.exp(-((i - spikeAt) ** 2) / 7);
    if (dipAt !== undefined) v -= dip * Math.exp(-((i - dipAt) ** 2) / 14);
    return v;
  });
}

function clock(i: number) {
  const mins = Math.round((i / (N - 1)) * (23 * 60 + 45));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export default function HorizonChart({
  theme = "dark",
  accent = { h: 17, s: 0.84, v: 1.0 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100) => `hsl(${accent.h} ${s}% ${l}%)`;
  const [bands, setBands] = useState(3);
  const [hover, setHover] = useState<number | null>(null);

  const series = useMemo(() => {
    const raw = [
      build(1, 18, 0.2),
      build(2, 16, 1.1),
      build(3, 22, 2.2),
      build(4, 14, 0.4, 33, 70),
      build(5, 15, 1.6),
      build(6, 10, 2.8, undefined, 0, 24, 36),
    ];
    const south = raw[3] ?? [];
    const peak = Math.max(...south.map((v) => Math.abs(v)), 1);
    raw[3] = south.map((v) => (v / peak) * 80);
    raw[3][33] = 80;
    return raw.map((row) => row.map((v) => Math.max(-SCALE, Math.min(SCALE, v))));
  }, []);

  let worst = { region: "ap-south", i: 33, v: 80 };
  series.forEach((row, r) => {
    row.forEach((v, i) => {
      if (v > worst.v) worst = { region: REGIONS[r] ?? "", i, v };
    });
  });

  const hi = hover === null ? worst : { region: "", i: hover, v: 0 };
  const hoverRegion = hover === null ? worst.region : REGIONS[
    series.reduce((best, row, r) => (Math.abs(row[hover] ?? 0) > Math.abs(series[best]?.[hover] ?? 0) ? r : best), 0)
  ];
  const hoverVal = hover === null ? worst.v : Math.max(...series.map((row) => row[hover] ?? 0));
  const headlineV = hover === null ? worst.v : hoverVal;
  const headlineWhere = hover === null ? `${worst.region} at ${clock(worst.i)}` : `${hoverRegion} at ${clock(hi.i)}`;

  const plotW = 250;
  const rowH = 26;
  const step = SCALE / (bands || 1);

  const area = (row: number[], band: number, positive: boolean) => {
    const pts = row.map((v, i) => {
      const x = (i / (row.length - 1 || 1)) * plotW;
      const mag = positive ? Math.max(0, v) : Math.max(0, -v);
      const h = Math.max(0, Math.min(1, (mag - band * step) / (step || 1))) * (rowH - 3);
      return [x, rowH - 2 - h] as const;
    });
    const line = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
    return `${line} L${plotW},${rowH} L0,${rowH} Z`;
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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(90% 40% at 50% 110%, ${t.accent}18, transparent 70%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M3 12c2-6 4-6 6 0s4 6 6 0 4-6 6 0" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>p95 latency vs normal</span>
        <div
          style={{
            marginLeft: "auto",
            display: "flex",
            gap: 1,
            padding: 2,
            borderRadius: 8,
            background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)",
            border: `1px solid ${t.line}`,
          }}
        >
          {[1, 2, 3, 4].map((b) => (
            <button
              key={b}
              onClick={() => setBands(b)}
              aria-pressed={bands === b}
              style={{
                width: 18,
                border: 0,
                borderRadius: 5,
                padding: "3px 0",
                font: "inherit",
                fontSize: 10,
                cursor: "pointer",
                background: bands === b ? t.raised : "transparent",
                color: bands === b ? t.ink : t.muted,
                boxShadow: bands === b ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {b}
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 10, display: "flex", alignItems: "baseline", gap: 6 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em" }}>
          {headlineV >= 0 ? "+" : ""}
          {Math.round(headlineV)}
        </span>
        <span style={{ fontSize: 12, color: t.ink2 }}>ms {hover === null ? "worst" : "at the crosshair"} · {headlineWhere}</span>
      </div>

      <div
        style={{ position: "relative", marginTop: 8 }}
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const x = e.clientX - rect.left - 72;
          if (x < 0) return;
          setHover(Math.max(0, Math.min(N - 1, Math.round((x / plotW) * (N - 1)))));
        }}
      >
        {series.map((row, r) => (
          <div key={REGIONS[r]} style={{ display: "grid", gridTemplateColumns: "72px 1fr", alignItems: "center", height: rowH + 2 }}>
            <span style={{ fontFamily: MONO, fontSize: 9, color: t.muted }}>{REGIONS[r]}</span>
            <svg width={plotW} height={rowH} style={{ display: "block", background: t.sunken, borderRadius: 3 }}>
              {Array.from({ length: bands }, (_, b) => (
                <path key={`n${b}`} d={area(row, b, false)} fill={t.dark ? `hsl(220 6% ${26 + b * 10}%)` : `hsl(220 6% ${78 - b * 8}%)`} />
              ))}
              {Array.from({ length: bands }, (_, b) => {
                const peakBand = b === bands - 1 && REGIONS[r] === worst.region;
                return (
                  <path
                    key={`p${b}`}
                    d={area(row, b, true)}
                    fill={A(t.dark ? 34 + b * 10 : 62 - b * 8)}
                    opacity={0.55 + b * 0.15}
                    style={{ filter: peakBand ? `drop-shadow(0 0 6px ${t.accent})` : "none" }}
                  />
                );
              })}
              {hover !== null && (
                <line x1={(hover / (N - 1)) * plotW} x2={(hover / (N - 1)) * plotW} y1={0} y2={rowH} stroke={t.ink} strokeWidth="1" opacity={0.7} />
              )}
            </svg>
          </div>
        ))}
        <div style={{ display: "flex", justifyContent: "space-between", marginLeft: 72, fontFamily: MONO, fontSize: 8, color: t.muted }}>
          <span>00:00</span>
          <span>06:00</span>
          <span>12:00</span>
          <span>18:00</span>
          <span>23:45</span>
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", marginTop: 10, fontSize: 10, color: t.muted }}>
        <span>Slower</span>
        <span style={{ width: 18, height: 6, marginLeft: 6, borderRadius: 2, background: `linear-gradient(90deg, ${A(36)}, ${t.accent})` }} />
        <span style={{ marginLeft: 10 }}>Faster</span>
        <span style={{ width: 18, height: 6, marginLeft: 6, borderRadius: 2, background: t.dark ? "linear-gradient(90deg, #3a3a3a, #6a6a6a)" : "linear-gradient(90deg, #d4d4d2, #9a9a98)" }} />
        <span style={{ marginLeft: "auto" }}>Full scale ±{SCALE} ms</span>
      </div>
    </div>
  );
}
