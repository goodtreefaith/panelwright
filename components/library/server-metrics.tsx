"use client";

// Server Metrics — single file, no dependencies besides React 18+.
// Copy this file into your app as components/server-metrics.tsx and render <ServerMetrics />.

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

type Metric = { key: string; label: string; pct: number; value: string; sub: string };

const METRICS: Metric[] = [
  { key: "cpu", label: "CPU", pct: 64, value: "64%", sub: "8 vCPU · load 5.1" },
  { key: "mem", label: "Memory", pct: 78, value: "12.5 GB", sub: "of 16 GB" },
  { key: "disk", label: "Disk", pct: 41, value: "205 GB", sub: "of 500 GB NVMe" },
  { key: "net", label: "Network", pct: 23, value: "230 Mb/s", sub: "of 1 Gb/s" },
];

export default function ServerMetrics({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<string | null>(null);

  const color = (p: number) => (p >= 85 ? t.bad : p >= 70 ? t.warn : t.accent);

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
        <span style={{ width: 7, height: 7, borderRadius: 999, background: t.ok, boxShadow: `0 0 0 3px ${t.ok}22` }} />
        <span style={{ fontWeight: 600, fontSize: 13 }}>web-prod-04</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>up 41d 6h</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 14 }}>
        {METRICS.map((m) => {
          const c = color(m.pct);
          const R = 30;
          const C = 2 * Math.PI * R;
          return (
            <div
              key={m.key}
              onMouseEnter={() => setHover(m.key)}
              onMouseLeave={() => setHover(null)}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                padding: "12px 6px 10px",
                border: `1px solid ${hover === m.key ? c : t.line}`,
                borderRadius: 10,
                background: t.panel,
                transition: "border-color .12s",
              }}
            >
              <svg width="76" height="76" viewBox="0 0 76 76">
                <circle cx="38" cy="38" r={R} fill="none" stroke={t.line} strokeWidth="7" />
                <circle
                  cx="38"
                  cy="38"
                  r={R}
                  fill="none"
                  stroke={c}
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={`${(m.pct / 100) * C} ${C}`}
                  transform="rotate(-90 38 38)"
                />
                <text x="38" y="43" textAnchor="middle" fontSize="15" fontWeight="600" fill={t.ink} fontFamily={SANS} style={{ fontVariantNumeric: "tabular-nums" }}>
                  {m.pct}
                </text>
              </svg>
              <div style={{ marginTop: 6, fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>{m.label}</div>
              <div style={{ marginTop: 3, fontFamily: MONO, fontSize: 11.5, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{m.value}</div>
              <div style={{ marginTop: 1, fontFamily: MONO, fontSize: 9, color: t.muted }}>{m.sub}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
