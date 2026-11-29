"use client";

// Spark Grid — single file, no dependencies besides React 18+.
// Copy this file into your app as components/spark-grid.tsx and render <SparkGrid />.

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

type Metric = { name: string; value: string; unit: string; data: number[]; goodUp: boolean };

const METRICS: Metric[] = [
  { name: "Signups", value: "1,284", unit: "/d", data: [32, 38, 35, 44, 41, 52, 49, 58, 61, 57, 66, 72], goodUp: true },
  { name: "Activation", value: "41.2", unit: "%", data: [38, 39, 37, 40, 41, 39, 42, 41, 43, 40, 42, 41], goodUp: true },
  { name: "Churn", value: "2.8", unit: "%", data: [3.4, 3.3, 3.5, 3.2, 3.1, 3.2, 3.0, 2.9, 3.0, 2.8, 2.9, 2.8], goodUp: false },
  { name: "MRR", value: "$318k", unit: "", data: [250, 256, 262, 268, 271, 279, 288, 294, 301, 307, 312, 318], goodUp: true },
  { name: "Latency", value: "212", unit: "ms", data: [180, 176, 190, 205, 198, 214, 225, 219, 230, 221, 216, 212], goodUp: false },
  { name: "NPS", value: "52", unit: "", data: [44, 45, 47, 46, 48, 49, 47, 50, 51, 50, 53, 52], goodUp: true },
  { name: "Tickets", value: "96", unit: "/d", data: [88, 92, 85, 101, 97, 110, 104, 99, 108, 102, 98, 96], goodUp: false },
  { name: "Trials", value: "412", unit: "", data: [300, 310, 295, 330, 342, 351, 360, 372, 380, 398, 405, 412], goodUp: true },
  { name: "Uptime", value: "99.98", unit: "%", data: [99.9, 99.95, 99.97, 99.99, 99.96, 99.98, 99.99, 99.97, 99.98, 99.99, 99.98, 99.98], goodUp: true },
  { name: "ARPU", value: "$47", unit: "", data: [41, 42, 42, 43, 44, 44, 45, 46, 45, 46, 47, 47], goodUp: true },
  { name: "Refunds", value: "0.6", unit: "%", data: [0.9, 0.8, 0.9, 0.7, 0.8, 0.7, 0.6, 0.7, 0.6, 0.6, 0.5, 0.6], goodUp: false },
  { name: "DAU", value: "18.4k", unit: "", data: [15, 15.4, 15.2, 16, 16.4, 16.8, 17.1, 17.4, 17.2, 17.9, 18.1, 18.4], goodUp: true },
];

export default function SparkGrid({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number | null>(null);
  const w = 74;
  const h = 26;

  return (
    <div
      style={{
        width: 360,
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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Weekly pulse</div>
        <span style={{ marginLeft: "auto", fontSize: 9.5, color: t.muted, fontFamily: MONO }}>last 12 weeks</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginTop: 12 }}>
        {METRICS.map((m, i) => {
          const lo = Math.min(...m.data);
          const hi = Math.max(...m.data);
          const span = hi - lo || 1;
          const pts = m.data.map((v, k) => [(k / (m.data.length - 1 || 1)) * w, h - 3 - ((v - lo) / span) * (h - 6)] as const);
          const d = pts.map((p, k) => `${k === 0 ? "M" : "L"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
          const first = m.data[0] || 1;
          const change = ((m.data[m.data.length - 1] - first) / first) * 100;
          const good = (change >= 0) === m.goodUp;
          const color = good ? t.ok : t.bad;
          const active = hover === i;
          return (
            <div
              key={m.name}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              style={{
                background: active ? t.panel : "transparent",
                border: `1px solid ${active ? t.line : "transparent"}`,
                borderRadius: 9,
                padding: "7px 8px",
                transition: "background 0.15s ease",
                cursor: "default",
                minWidth: 0,
              }}
            >
              <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {m.name}
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 2, marginTop: 2 }}>
                <span style={{ fontSize: 15, fontWeight: 600, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums" }}>{m.value}</span>
                <span style={{ fontSize: 9.5, color: t.muted }}>{m.unit}</span>
              </div>
              <svg width="100%" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ display: "block", marginTop: 4, height: h, overflow: "visible" }}>
                <path d={d} fill="none" stroke={color} strokeWidth={active ? 1.9 : 1.5} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              </svg>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 3, fontSize: 9.5, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
                <span style={{ color }}>{change >= 0 ? "+" : "−"}{Math.abs(change).toFixed(1)}%</span>
                <span style={{ color: t.muted }}>{active ? `from ${m.data[0]}` : ""}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
