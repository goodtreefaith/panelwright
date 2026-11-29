"use client";

// Report Builder — single file, no dependencies besides React 18+.
// Copy this file into your app as components/report-builder.tsx and render <ReportBuilder />.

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

const METRICS: string[] = ["Revenue", "Sessions", "Signups", "Churn"];
const DIMENSIONS: string[] = ["Channel", "Plan", "Country", "Device"];
type ChartType = "bar" | "line" | "pie";

// values per dimension × metric; seeded so the preview is stable
const DATA: Record<string, { labels: string[]; values: Record<string, number[]> }> = {
  Channel: {
    labels: ["Organic", "Direct", "Paid", "Email", "Social"],
    values: { Revenue: [48, 42, 37, 24, 5], Sessions: [14, 18, 6, 3, 4], Signups: [540, 420, 310, 205, 88], Churn: [1.6, 1.9, 3.1, 1.1, 3.8] },
  },
  Plan: {
    labels: ["Starter", "Growth", "Team", "Scale"],
    values: { Revenue: [21, 61, 99, 52], Sessions: [9, 14, 11, 6], Signups: [820, 410, 160, 40], Churn: [3.4, 2.1, 1.3, 0.8] },
  },
  Country: {
    labels: ["US", "DE", "JP", "GB", "PH"],
    values: { Revenue: [84, 32, 27, 25, 15], Sessions: [21, 7, 6, 5, 4], Signups: [610, 190, 160, 150, 240], Churn: [1.7, 1.5, 1.2, 2.2, 3.6] },
  },
  Device: {
    labels: ["Desktop", "Mobile", "Tablet"],
    values: { Revenue: [142, 61, 12], Sessions: [21, 17, 3], Signups: [980, 620, 90], Churn: [1.6, 2.8, 2.2] },
  },
};
const UNITS: Record<string, string> = { Revenue: "$k", Sessions: "k", Signups: "", Churn: "%" };
const PIE_COLORS = ["#0a6c86", "#1b7f4c", "#9a6200", "#b8322a", "#6f7c82"];

export default function ReportBuilder({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [metric, setMetric] = useState<string>("Revenue");
  const [dim, setDim] = useState<string>("Channel");
  const [chart, setChart] = useState<ChartType>("bar");

  const set = DATA[dim];
  const vals = set.values[metric];
  const max = Math.max(...vals, 1);
  const sum = vals.reduce((a, b) => a + b, 0);
  const unit = UNITS[metric];

  const chip = (label: string, on: boolean, onClick: () => void, name: string) => (
    <button
      key={label}
      aria-label={`${name} ${label}`}
      aria-pressed={on}
      onClick={onClick}
      style={{
        border: `1px solid ${on ? t.accent : t.line}`,
        background: on ? `${t.accent}16` : "transparent",
        color: on ? t.accent : t.ink2,
        borderRadius: 999,
        padding: "3px 10px",
        fontSize: 10.5,
        fontWeight: on ? 600 : 450,
        cursor: "pointer",
      }}
    >
      {label}
    </button>
  );

  const label = (s: string) => (
    <div style={{ fontSize: 9.5, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted, marginBottom: 6 }}>{s}</div>
  );

  const W = 300;
  const H = 96;
  const slot = W / vals.length;
  const linePts = vals.map((v, i) => `${(slot * i + slot / 2).toFixed(1)},${(H - (v / max) * (H - 14) - 4).toFixed(1)}`).join(" ");

  // pie
  const R = 34;
  const C = 2 * Math.PI * R;
  let off = 0;
  const arcs = vals.map((v, i) => {
    const len = (v / (sum || 1)) * C;
    const a = { len: Math.max(len - 1.5, 0), off, color: PIE_COLORS[i % PIE_COLORS.length] };
    off += len;
    return a;
  });

  return (
    <div
      style={{
        width: 356,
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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Report builder</div>
        <div style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: MONO }}>unsaved · last 30d</div>
      </div>

      <div style={{ marginTop: 12 }}>
        {label("Metric")}
        <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>{METRICS.map((m) => chip(m, metric === m, () => setMetric(m), "Metric"))}</div>
      </div>
      <div style={{ marginTop: 11 }}>
        {label("Break down by")}
        <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>{DIMENSIONS.map((d) => chip(d, dim === d, () => setDim(d), "Dimension"))}</div>
      </div>

      <div style={{ display: "flex", alignItems: "center", marginTop: 12 }}>
        {label("Chart")}
        <div style={{ marginLeft: "auto", marginTop: -6, display: "flex", gap: 2, background: t.panel, padding: 2, borderRadius: 7 }}>
          {(["bar", "line", "pie"] as const).map((c) => (
            <button
              key={c}
              aria-label={`Chart type ${c}`}
              aria-pressed={chart === c}
              onClick={() => setChart(c)}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 9px",
                fontSize: 10,
                fontFamily: MONO,
                cursor: "pointer",
                background: chart === c ? t.bg : "transparent",
                color: chart === c ? t.ink : t.muted,
                boxShadow: chart === c ? "0 1px 2px rgba(0,0,0,.08)" : "none",
              }}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div style={{ background: t.panel, borderRadius: 10, padding: "12px 12px 10px", marginTop: 4 }}>
        <div style={{ display: "flex", alignItems: "baseline", fontSize: 11 }}>
          <span style={{ fontWeight: 600, color: t.ink }}>
            {metric} by {dim.toLowerCase()}
          </span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
            {metric === "Churn" ? `avg ${(sum / (vals.length || 1)).toFixed(1)}%` : `Σ ${sum.toLocaleString()}${unit}`}
          </span>
        </div>

        {chart === "pie" ? (
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 10 }}>
            <svg width={92} height={92} viewBox="0 0 92 92" aria-hidden>
              <g transform="rotate(-90 46 46)">
                {arcs.map((a, i) => (
                  <circle key={i} cx={46} cy={46} r={R} fill="none" stroke={a.color} strokeWidth={14} strokeDasharray={`${a.len} ${C - a.len}`} strokeDashoffset={-a.off} />
                ))}
              </g>
            </svg>
            <div style={{ flex: 1, display: "grid", gap: 3 }}>
              {set.labels.map((l, i) => (
                <div key={l} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 10.5 }}>
                  <span style={{ width: 7, height: 7, borderRadius: 2, background: PIE_COLORS[i % PIE_COLORS.length] }} />
                  <span style={{ color: t.ink2 }}>{l}</span>
                  <span style={{ marginLeft: "auto", fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
                    {((vals[i] / (sum || 1)) * 100).toFixed(0)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <svg width="100%" viewBox={`0 0 ${W} ${H + 16}`} style={{ display: "block", marginTop: 8 }}>
            <line x1={0} x2={W} y1={H} y2={H} stroke={t.line} />
            {chart === "bar" &&
              vals.map((v, i) => {
                const h = (v / max) * (H - 14);
                return (
                  <g key={set.labels[i]}>
                    <rect x={slot * i + 8} y={H - h} width={slot - 16} height={h} rx={3} fill={t.accent} opacity={0.8} style={{ transition: "all .25s ease" }} />
                    <text x={slot * i + slot / 2} y={H - h - 4} textAnchor="middle" fontSize={8.5} fontFamily={MONO} fill={t.ink2}>
                      {v}
                    </text>
                  </g>
                );
              })}
            {chart === "line" && (
              <>
                <polyline points={linePts} fill="none" stroke={t.accent} strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round" />
                {vals.map((v, i) => (
                  <circle key={i} cx={slot * i + slot / 2} cy={H - (v / max) * (H - 14) - 4} r={3} fill={t.accent} stroke={t.panel} strokeWidth={1.4} />
                ))}
              </>
            )}
            {set.labels.map((l, i) => (
              <text key={l} x={slot * i + slot / 2} y={H + 12} textAnchor="middle" fontSize={8.5} fontFamily={MONO} fill={t.muted}>
                {l}
              </text>
            ))}
          </svg>
        )}
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        <button
          aria-label="Save report"
          style={{
            flex: 1,
            border: 0,
            background: t.ink,
            color: t.bg,
            borderRadius: 8,
            padding: "7px 0",
            fontSize: 11.5,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Save report
        </button>
        <button
          aria-label="Export CSV"
          style={{
            border: `1px solid ${t.line}`,
            background: "transparent",
            color: t.ink2,
            borderRadius: 8,
            padding: "7px 12px",
            fontSize: 11.5,
            cursor: "pointer",
          }}
        >
          Export CSV
        </button>
      </div>
    </div>
  );
}
