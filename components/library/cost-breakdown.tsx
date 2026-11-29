"use client";

// Cost Breakdown — single file, no dependencies besides React 18+.
// Copy this file into your app as components/cost-breakdown.tsx and render <CostBreakdown />.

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

type Month = { m: string; inference: number; storage: number; egress: number };

const DATA: Month[] = [
  { m: "Jun", inference: 4120, storage: 880, egress: 420 },
  { m: "Jul", inference: 4680, storage: 910, egress: 460 },
  { m: "Aug", inference: 5340, storage: 960, egress: 590 },
  { m: "Sep", inference: 6210, storage: 1010, egress: 640 },
  { m: "Oct", inference: 7480, storage: 1080, egress: 710 },
  { m: "Nov", inference: 8260, storage: 1140, egress: 780 },
];

export default function CostBreakdown({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number>(DATA.length - 1);

  const series: { key: "inference" | "storage" | "egress"; label: string; color: string }[] = [
    { key: "inference", label: "Inference", color: t.accent },
    { key: "storage", label: "Storage", color: t.ok },
    { key: "egress", label: "Egress", color: t.warn },
  ];

  const totals = DATA.map((d) => d.inference + d.storage + d.egress);
  const max = Math.max(...totals) || 1;
  const cur = DATA[hover];
  const curTotal = totals[hover];
  const prevTotal = hover > 0 ? totals[hover - 1] : curTotal;
  const change = ((curTotal - prevTotal) / (prevTotal || 1)) * 100;
  const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
  const chartH = 120;

  return (
    <div
      style={{
        width: 380,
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
        <span style={{ fontWeight: 600, fontSize: 13 }}>Cloud spend</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.muted }}>last 6 months</span>
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 12 }}>
        <span style={{ fontSize: 30, fontWeight: 600, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums" }}>{usd(curTotal)}</span>
        <span style={{ fontFamily: MONO, fontSize: 11, color: change > 0 ? t.warn : t.ok, fontVariantNumeric: "tabular-nums" }}>
          <svg width="8" height="8" viewBox="0 0 10 10" aria-hidden="true" style={{ marginRight: 4 }}><path d={change > 0 ? "M5 1.5 9 8.5H1z" : "M5 8.5 1 1.5h8z"} fill="currentColor" /></svg>
          {Math.abs(change).toFixed(1)}%
        </span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.muted }}>{cur.m} 2026</span>
      </div>

      <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: chartH, marginTop: 14, borderBottom: `1px solid ${t.line}` }}>
        {DATA.map((d, i) => {
          const total = totals[i];
          const active = hover === i;
          return (
            <button
              key={d.m}
              aria-label={`Show ${d.m} costs`}
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onClick={() => setHover(i)}
              style={{
                flex: 1,
                height: "100%",
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                border: "none",
                background: "transparent",
                padding: 0,
                cursor: "pointer",
                opacity: active ? 1 : 0.55,
                transition: "opacity .12s",
              }}
            >
              <div style={{ height: `${(total / max) * 100}%`, display: "flex", flexDirection: "column-reverse", gap: 1.5 }}>
                {series.map((s) => (
                  <div
                    key={s.key}
                    style={{
                      height: `${(d[s.key] / (total || 1)) * 100}%`,
                      background: s.color,
                      borderRadius: s.key === "egress" ? "3px 3px 0 0" : 0,
                      minHeight: 2,
                    }}
                  />
                ))}
              </div>
            </button>
          );
        })}
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
        {DATA.map((d, i) => (
          <span
            key={d.m}
            style={{ flex: 1, textAlign: "center", fontFamily: MONO, fontSize: 9.5, color: hover === i ? t.ink : t.muted }}
          >
            {d.m}
          </span>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginTop: 14, paddingTop: 12, borderTop: `1px solid ${t.line}` }}>
        {series.map((s) => (
          <div key={s.key}>
            <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 10, color: t.muted }}>
              <span style={{ width: 6, height: 6, borderRadius: 2, background: s.color }} />
              {s.label}
            </div>
            <div style={{ marginTop: 3, fontFamily: MONO, fontSize: 12, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{usd(cur[s.key])}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
