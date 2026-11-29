"use client";

// Cluster Heatmap — single file, no dependencies besides React 18+.
// Copy this file into your app as components/cluster-heatmap.tsx and render <ClusterHeatmap />.

import { useState } from "react";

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
const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';

const N = 8;

// Deterministic request-density grid (requests/sec per node), no randomness so SSR matches.
const GRID: number[] = Array.from({ length: N * N }, (_, i) => {
  const r = Math.floor(i / N);
  const c = i % N;
  const hotspot = Math.exp(-(((r - 2) ** 2 + (c - 5) ** 2) / 5)) * 100;
  const second = Math.exp(-(((r - 6) ** 2 + (c - 1) ** 2) / 3.5)) * 62;
  const wave = 14 + ((r * 7 + c * 13) % 17);
  return Math.round(Math.min(100, hotspot + second + wave));
});

export default function ClusterHeatmap({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number | null>(GRID.indexOf(Math.max(...GRID)));

  const max = Math.max(...GRID) || 1;
  const total = GRID.reduce((a, v) => a + v * 24, 0);
  const hot = GRID.filter((v) => v >= 75).length;

  const cell = (v: number) => {
    const k = v / max;
    return k > 0.75 ? t.bad : k > 0.5 ? t.warn : t.accent;
  };

  const hv = hover === null ? null : GRID[hover];
  const nodeName = (i: number) => `node-${String.fromCharCode(97 + Math.floor(i / N))}${(i % N) + 1}`;

  return (
    <div
      style={{
        width: 340,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        fontSize: 12,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontWeight: 600, fontSize: 13 }}>Request density</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          64 nodes · {hot} hot
        </span>
      </div>

      <div
        style={{ display: "grid", gridTemplateColumns: `repeat(${N}, 1fr)`, gap: 3, marginTop: 14 }}
        onMouseLeave={() => setHover(null)}
      >
        {GRID.map((v, i) => (
          <div
            key={i}
            onMouseEnter={() => setHover(i)}
            style={{
              aspectRatio: "1 / 1",
              borderRadius: 4,
              background: cell(v),
              opacity: 0.12 + 0.88 * (v / max),
              outline: hover === i ? `2px solid ${t.ink}` : "none",
              outlineOffset: 1,
              cursor: "crosshair",
            }}
          />
        ))}
      </div>

      <div
        style={{
          marginTop: 12,
          display: "flex",
          alignItems: "baseline",
          gap: 10,
          height: 34,
          paddingTop: 8,
          borderTop: `1px solid ${t.line}`,
        }}
      >
        {hover !== null && hv !== null ? (
          <>
            <span style={{ fontFamily: MONO, fontSize: 11, fontWeight: 600 }}>{nodeName(hover)}</span>
            <span style={{ fontFamily: MONO, fontSize: 11, color: cell(hv), fontVariantNumeric: "tabular-nums" }}>
              {(hv * 24).toLocaleString("en-US")} req/s
            </span>
            <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
              {Math.round((hv / max) * 100)}% of peak
            </span>
          </>
        ) : (
          <>
            <span style={{ fontSize: 11, color: t.muted }}>Total</span>
            <span style={{ fontFamily: MONO, fontSize: 11, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
              {total.toLocaleString("en-US")} req/s
            </span>
          </>
        )}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
        <span style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted }}>idle</span>
        <div style={{ flex: 1, display: "flex", height: 6, borderRadius: 999, overflow: "hidden" }}>
          {[0.15, 0.3, 0.45, 0.6].map((o) => (
            <div key={o} style={{ flex: 1, background: t.accent, opacity: o }} />
          ))}
          {[0.7, 0.85].map((o) => (
            <div key={o} style={{ flex: 1, background: t.warn, opacity: o }} />
          ))}
          {[0.8, 1].map((o) => (
            <div key={o} style={{ flex: 1, background: t.bad, opacity: o }} />
          ))}
        </div>
        <span style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted }}>saturated</span>
      </div>
    </div>
  );
}
