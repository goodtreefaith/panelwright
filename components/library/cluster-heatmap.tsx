"use client";

// Cluster Heatmap — single file, no dependencies besides React 18+.
// Copy this file into your app as components/cluster-heatmap.tsx and render <ClusterHeatmap />.

import { useState, type CSSProperties } from "react";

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

const METRICS = ["CPU", "Memory", "Network"] as const;
type Metric = (typeof METRICS)[number];
const ZONES = ["All", "a", "b", "c"] as const;

const SERIES: Record<Metric, number[]> = {
  CPU: [42, 55, 38, 61, 44, 30, 92, 50, 41, 58, 27, 46, 52, 47, 39, 44, 60, 29, 48, 42, 51, 31, 91, 40, 56, 43, 49, 28, 45, 53, 38, 41, 47, 62, 33, 50, 44, 88, 39, 46],
  Memory: [63, 40, 55, 48, 70, 44, 90, 38, 60, 71, 49, 58, 66, 63, 45, 50, 72, 41, 55, 47, 68, 43, 88, 51, 59, 46, 62, 44, 57, 69, 42, 48, 64, 75, 50, 61, 58, 86, 43, 52],
  Network: [26, 40, 33, 48, 22, 55, 30, 41, 28, 36, 44, 31, 29, 26, 38, 42, 35, 50, 27, 33, 46, 24, 91, 32, 39, 28, 34, 45, 30, 37, 25, 41, 29, 48, 33, 36, 27, 89, 31, 40],
};

function zoneOf(i: number) {
  const col = i % 8;
  return col < 3 ? "a" : col < 6 ? "b" : "c";
}

export default function ClusterHeatmap({
  theme = "dark",
  accent = { h: 18, s: 0.75, v: 0.98 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [metric, setMetric] = useState<Metric>("CPU");
  const [zone, setZone] = useState<(typeof ZONES)[number]>("All");
  const [sel, setSel] = useState(13);
  const [drained, setDrained] = useState<number[]>([]);
  const values = SERIES[metric];
  const visible = values.map((v, i) => (zone === "All" || zoneOf(i) === zone ? i : -1)).filter((i) => i >= 0);
  const live = visible.filter((i) => !drained.includes(i));
  const avg = Math.round(live.reduce((a, i) => a + (values[i] ?? 0), 0) / (live.length || 1));
  const hot = live.filter((i) => (values[i] ?? 0) >= 85).length;
  const coldHue = (accent.h + 205) % 360;

  function color(v: number) {
    if (v >= 85) return t.accent;
    const l = 24 + (v / 100) * 30;
    return `hsl(${coldHue} ${Math.round(accent.s * 62)}% ${l}%)`;
  }

  const node = sel;
  const cpu = SERIES.CPU[node] ?? 0;
  const mem = SERIES.Memory[node] ?? 0;
  const net = SERIES.Network[node] ?? 0;
  const pods = node === 13 ? 12 : 8 + (node % 7);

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
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" opacity="0.55" />
          <rect x="3" y="14" width="7" height="7" rx="1" opacity="0.55" />
          <rect x="14" y="14" width="7" height="7" rx="1" opacity="0.85" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em", fontFamily: MONO }}>prod-eu-west</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>40 NODES</span>
      </div>

      <div style={{ position: "relative", marginTop: 10, display: "flex", alignItems: "baseline", gap: 8 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{avg}%</span>
        <span style={{ fontSize: 12, color: t.ink2 }}>average {metric === "CPU" ? "CPU" : metric.toLowerCase()}</span>
      </div>
      <div style={{ position: "relative", marginTop: 2, fontSize: 11.5 }}>
        <span style={{ color: t.bad, fontWeight: 650 }}>{hot} hot</span>
        <span style={{ color: t.muted }}> · {drained.length} drained</span>
      </div>

      <div style={{ position: "relative", marginTop: 10, display: "flex", justifyContent: "center" }}>
        <div style={{ display: "flex", gap: 1, padding: 2, borderRadius: 8, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
          {METRICS.map((m) => (
            <button key={m} type="button" onClick={() => setMetric(m)} style={seg(t, metric === m)}>{m}</button>
          ))}
        </div>
      </div>
      <div style={{ position: "relative", marginTop: 8, display: "flex", gap: 4 }}>
        {ZONES.map((z) => (
          <button key={z} type="button" onClick={() => setZone(z)} style={{ ...seg(t, zone === z), borderRadius: 7, padding: "3px 8px" }}>{z}</button>
        ))}
      </div>

      <div style={{ position: "relative", marginTop: 10, display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 4 }}>
        {values.map((v, i) => {
          const hidden = zone !== "All" && zoneOf(i) !== zone;
          const isDrain = drained.includes(i);
          const isHot = v >= 85 && !isDrain;
          const on = sel === i;
          return (
            <button
              key={i}
              type="button"
              onClick={() => setSel(i)}
              aria-label={`node-${zoneOf(i)}-${i + 1}`}
              style={{
                height: 28,
                borderRadius: 6,
                border: on ? `1.5px solid ${t.ink}` : "none",
                background: hidden ? "transparent" : isDrain ? t.raised : color(v),
                opacity: hidden ? 0.15 : isHot ? 1 : 0.95,
                boxShadow: isHot && !hidden ? t.accentGlow : "none",
                cursor: "pointer",
                padding: 0,
              }}
            />
          );
        })}
      </div>

      <div style={{ position: "relative", marginTop: 8, display: "flex", alignItems: "center", gap: 6, fontFamily: MONO, fontSize: 9, color: t.muted }}>
        <span>0%</span>
        <span style={{ flex: 1, height: 4, borderRadius: 2, background: `linear-gradient(90deg, hsl(${coldHue} 40% 28%), ${t.accent})` }} />
        <span>85%</span>
        <span style={{ width: 8, height: 8, borderRadius: 2, background: t.accent, boxShadow: t.accentGlow }} />
        <span>hot</span>
      </div>

      <div style={{ position: "relative", marginTop: 10, display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", borderRadius: 12, background: t.sunken, border: `1px solid ${t.line}` }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: MONO, fontSize: 12, fontWeight: 650 }}>node-{zoneOf(node)}-{node + 1}</div>
          <div style={{ marginTop: 2, fontSize: 11, color: t.ink2 }}>
            CPU {cpu}% · Mem {mem}% · Net {net}%
          </div>
          <div style={{ fontSize: 10.5, color: t.muted }}>{pods} pods · zone {zoneOf(node)}{drained.includes(node) ? " · drained" : ""}</div>
        </div>
        <button
          type="button"
          onClick={() => setDrained((d) => (d.includes(sel) ? d.filter((x) => x !== sel) : [...d, sel]))}
          style={{
            height: 30,
            borderRadius: 8,
            border: `1px solid ${t.lineStrong}`,
            background: t.raised,
            color: t.ink,
            font: "inherit",
            fontSize: 12,
            padding: "0 12px",
            cursor: "pointer",
          }}
        >
          {drained.includes(sel) ? "Undrain" : "Drain"}
        </button>
      </div>
    </div>
  );
}

function seg(t: ReturnType<typeof kit>, on: boolean): CSSProperties {
  return {
    border: 0,
    borderRadius: 5,
    padding: "3px 8px",
    font: "inherit",
    fontSize: 10.5,
    cursor: "pointer",
    background: on ? t.raised : "transparent",
    color: on ? t.ink : t.muted,
    boxShadow: on ? `0 1px 0 ${t.lineStrong}` : "none",
  };
}
