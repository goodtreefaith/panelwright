"use client";

// KPI Tiles — single file, no dependencies besides React 18+.
// Copy this file into your app as components/kpi-tiles.tsx and render <KpiTiles />.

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

type Tile = { key: string; label: string; value: string; delta: number; lowerIsBetter?: boolean; series: number[]; sub: string };

const TILES: Tile[] = [
  { key: "mrr", label: "MRR", value: "$228.4k", delta: 6.7, series: [182, 186, 191, 190, 197, 203, 209, 214, 221, 228], sub: "net new $14.3k" },
  { key: "users", label: "Active users", value: "41,206", delta: 3.2, series: [36, 37, 37, 38, 39, 38, 40, 40, 41, 41], sub: "DAU 12,840" },
  { key: "churn", label: "Logo churn", value: "1.9%", delta: -0.4, lowerIsBetter: true, series: [2.6, 2.5, 2.4, 2.4, 2.2, 2.3, 2.1, 2.0, 2.0, 1.9], sub: "37 accounts" },
  { key: "nrr", label: "Net revenue retention", value: "112%", delta: -1.8, series: [118, 117, 116, 116, 115, 114, 114, 113, 112, 112], sub: "trailing 12 mo" },
];

// Small stroke arrow used for trend deltas (0 = up, 180 = down).
function Arrow({ deg = 0, size = 9 }: { deg?: number; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 10 10"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      style={{ display: "inline-block", verticalAlign: "-1px", transform: `rotate(${deg}deg)`, flexShrink: 0 }}
    >
      <path d="M5 8.5V1.8M2 4.6l3-3 3 3" />
    </svg>
  );
}

export default function KpiTiles({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [sel, setSel] = useState<string>("mrr");

  return (
    <div
      style={{
        width: 352,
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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Business health</div>
        <div style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: MONO }}>vs last 30d</div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 12 }}>
        {TILES.map((tile) => {
          const good = tile.lowerIsBetter ? tile.delta <= 0 : tile.delta >= 0;
          const color = good ? t.ok : t.bad;
          const isSel = sel === tile.key;
          const min = Math.min(...tile.series);
          const max = Math.max(...tile.series);
          const w = 128;
          const h = 30;
          const pts = tile.series.map((v, i) => [(i / (tile.series.length - 1)) * w, h - ((v - min) / (max - min || 1)) * (h - 6) - 3] as const);
          const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
          return (
            <button
              key={tile.key}
              aria-label={`Select ${tile.label}`}
              aria-pressed={isSel}
              onClick={() => setSel(tile.key)}
              style={{
                all: "unset",
                boxSizing: "border-box",
                cursor: "pointer",
                padding: 11,
                borderRadius: 8,
                background: isSel ? t.panel : t.bg,
                border: `1px solid ${isSel ? t.ink2 : t.line}`,
                transition: "background .15s ease, border-color .15s ease",
                display: "block",
              }}
            >
              <div style={{ fontSize: 10.5, color: t.muted, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {tile.label}
              </div>
              <div style={{ fontSize: 21, fontWeight: 600, letterSpacing: "-0.03em", marginTop: 4, fontVariantNumeric: "tabular-nums" }}>{tile.value}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 3 }}>
                <span
                  style={{
                    fontSize: 10.5,
                    fontWeight: 550,
                    color,
                    background: `${color}14`,
                    padding: "0 5px",
                    borderRadius: 4,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  <Arrow deg={tile.delta >= 0 ? 0 : 180} /> {Math.abs(tile.delta).toFixed(1)}%
                </span>
                <span style={{ fontSize: 9.5, color: t.muted, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{tile.sub}</span>
              </div>
              <svg width="100%" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ display: "block", marginTop: 8, height: 30 }}>
                <polygon points={`0,${h} ${line} ${w},${h}`} fill={color} fillOpacity={0.1} />
                <polyline points={line} fill="none" stroke={color} strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              </svg>
            </button>
          );
        })}
      </div>

      <div style={{ marginTop: 12, fontSize: 10.5, color: t.muted }}>
        {(() => {
          const s = TILES.find((x) => x.key === sel) ?? TILES[0];
          return (
            <>
              <b style={{ color: t.ink2, fontWeight: 550 }}>{s.label}</b> · 10-week trend from {s.series[0]} to {s.series[s.series.length - 1]}
            </>
          );
        })()}
      </div>
    </div>
  );
}
