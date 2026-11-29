"use client";

// Period Compare — single file, no dependencies besides React 18+.
// Copy this file into your app as components/period-compare.tsx and render <PeriodCompare />.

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

type Metric = { label: string; now: number; prev: number; fmt: (n: number) => string; lowerIsBetter?: boolean };

const money = (n: number) => `$${n >= 1000 ? (n / 1000).toFixed(1) + "k" : n.toFixed(0)}`;
const count = (n: number) => n.toLocaleString();
const pct = (n: number) => `${n.toFixed(1)}%`;

const MONTHLY: Metric[] = [
  { label: "Revenue", now: 228400, prev: 214100, fmt: money },
  { label: "New signups", now: 3184, prev: 2791, fmt: count },
  { label: "Activation rate", now: 41.6, prev: 43.2, fmt: pct },
  { label: "Churned accounts", now: 37, prev: 44, fmt: count, lowerIsBetter: true },
  { label: "Support tickets", now: 612, prev: 548, fmt: count, lowerIsBetter: true },
];

const WEEKLY: Metric[] = [
  { label: "Revenue", now: 54200, prev: 55800, fmt: money },
  { label: "New signups", now: 742, prev: 698, fmt: count },
  { label: "Activation rate", now: 42.4, prev: 40.9, fmt: pct },
  { label: "Churned accounts", now: 9, prev: 8, fmt: count, lowerIsBetter: true },
  { label: "Support tickets", now: 131, prev: 142, fmt: count, lowerIsBetter: true },
];

export default function PeriodCompare({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [mode, setMode] = useState<"month" | "week">("month");
  const metrics = mode === "month" ? MONTHLY : WEEKLY;
  const labels = mode === "month" ? ["Nov", "Oct"] : ["This wk", "Last wk"];

  const better = metrics.filter((m) => (m.lowerIsBetter ? m.now < m.prev : m.now > m.prev)).length;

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
      <div style={{ display: "flex", alignItems: "center" }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 600 }}>Period comparison</div>
          <div style={{ fontSize: 10.5, color: t.muted, marginTop: 2 }}>
            <b style={{ color: t.ok, fontWeight: 600 }}>{better}</b> of {metrics.length} metrics improved
          </div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 2, background: t.panel, padding: 2, borderRadius: 7 }}>
          {(["month", "week"] as const).map((k) => (
            <button
              key={k}
              aria-label={`Compare by ${k}`}
              onClick={() => setMode(k)}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 8px",
                fontSize: 10,
                fontFamily: MONO,
                cursor: "pointer",
                background: mode === k ? t.bg : "transparent",
                color: mode === k ? t.ink : t.muted,
                boxShadow: mode === k ? "0 1px 2px rgba(0,0,0,.08)" : "none",
              }}
            >
              {k === "month" ? "MoM" : "WoW"}
            </button>
          ))}
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 66px 66px 66px",
          columnGap: 6,
          marginTop: 14,
          paddingBottom: 6,
          borderBottom: `1px solid ${t.line}`,
          fontSize: 9.5,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          fontFamily: MONO,
          color: t.muted,
        }}
      >
        <span>Metric</span>
        <span style={{ textAlign: "right", color: t.ink2 }}>{labels[0]}</span>
        <span style={{ textAlign: "right" }}>{labels[1]}</span>
        <span style={{ textAlign: "right" }}>Δ</span>
      </div>

      {metrics.map((m) => {
        const d = ((m.now - m.prev) / (m.prev || 1)) * 100;
        const good = m.lowerIsBetter ? d <= 0 : d >= 0;
        const color = good ? t.ok : t.bad;
        const hi = Math.max(m.now, m.prev, 1);
        return (
          <div key={m.label} style={{ padding: "9px 0 8px", borderBottom: `1px solid ${t.line}` }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 66px 66px 66px", columnGap: 6, alignItems: "center" }}>
              <span style={{ fontSize: 11.5, color: t.ink2 }}>{m.label}</span>
              <span style={{ textAlign: "right", fontFamily: MONO, fontSize: 12, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
                {m.fmt(m.now)}
              </span>
              <span style={{ textAlign: "right", fontFamily: MONO, fontSize: 11, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
                {m.fmt(m.prev)}
              </span>
              <span style={{ textAlign: "right" }}>
                <span
                  style={{
                    display: "inline-block",
                    fontFamily: MONO,
                    fontSize: 10,
                    fontWeight: 550,
                    color,
                    background: `${color}14`,
                    padding: "1px 5px",
                    borderRadius: 5,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {d >= 0 ? "+" : "−"}
                  {Math.abs(d).toFixed(1)}%
                </span>
              </span>
            </div>
            <div style={{ display: "grid", gap: 2, marginTop: 6 }}>
              <div style={{ height: 3, borderRadius: 999, background: t.panel }}>
                <div style={{ width: `${(m.now / hi) * 100}%`, height: "100%", borderRadius: 999, background: t.accent, transition: "width .3s ease" }} />
              </div>
              <div style={{ height: 3, borderRadius: 999, background: t.panel }}>
                <div style={{ width: `${(m.prev / hi) * 100}%`, height: "100%", borderRadius: 999, background: t.muted, opacity: 0.5, transition: "width .3s ease" }} />
              </div>
            </div>
          </div>
        );
      })}

      <div style={{ display: "flex", gap: 12, marginTop: 11, fontSize: 10.5, color: t.muted }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
          <span style={{ width: 10, height: 3, borderRadius: 2, background: t.accent }} />
          {labels[0]}
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
          <span style={{ width: 10, height: 3, borderRadius: 2, background: t.muted, opacity: 0.5 }} />
          {labels[1]}
        </span>
        <span style={{ marginLeft: "auto" }}>green = better</span>
      </div>
    </div>
  );
}
