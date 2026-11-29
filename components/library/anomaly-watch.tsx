"use client";

// Anomaly Watch — single file, no dependencies besides React 18+.
// Copy this file into your app as components/anomaly-watch.tsx and render <AnomalyWatch />.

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

type Severity = "high" | "medium" | "low";
type Anomaly = { id: string; metric: string; severity: Severity; deviation: number; ts: string; note: string; spark: number[] };

const ANOMALIES: Anomaly[] = [
  { id: "a1", metric: "checkout_error_rate", severity: "high", deviation: 312, ts: "08:14", note: "Stripe 3DS timeouts, EU region", spark: [2, 2, 3, 2, 3, 2, 9, 14, 11] },
  { id: "a2", metric: "signup_conversion", severity: "medium", deviation: -28, ts: "07:40", note: "Drop after form v2 release", spark: [9, 9, 10, 9, 8, 8, 6, 6, 6] },
  { id: "a3", metric: "api_p95_latency", severity: "medium", deviation: 64, ts: "06:52", note: "Elevated on /v1/search", spark: [3, 3, 4, 3, 3, 4, 5, 6, 5] },
  { id: "a4", metric: "email_bounce_rate", severity: "low", deviation: 18, ts: "Yesterday 22:05", note: "Spike from one bulk import", spark: [2, 2, 2, 3, 2, 3, 3, 3, 3] },
  { id: "a5", metric: "daily_active_users", severity: "low", deviation: -9, ts: "Yesterday 19:30", note: "Holiday weekend seasonality", spark: [7, 7, 8, 7, 6, 6, 6, 5, 6] },
];

export default function AnomalyWatch({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [filter, setFilter] = useState<"all" | Severity>("all");
  const [open, setOpen] = useState<string | null>("a1");
  const [dismissed, setDismissed] = useState<string[]>([]);

  const color = (s: Severity) => (s === "high" ? t.bad : s === "medium" ? t.warn : t.muted);
  const visible = ANOMALIES.filter((a) => !dismissed.includes(a.id) && (filter === "all" || a.severity === filter));
  const highCount = ANOMALIES.filter((a) => a.severity === "high" && !dismissed.includes(a.id)).length;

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
      <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
        <span
          style={{
            width: 7,
            height: 7,
            borderRadius: 999,
            background: highCount ? t.bad : t.ok,
            boxShadow: `0 0 0 3px ${(highCount ? t.bad : t.ok)}22`,
            animation: "awpulse 2s ease-in-out infinite",
          }}
        />
        <span style={{ fontSize: 12, fontWeight: 600 }}>Anomaly watch</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.muted }}>
          {visible.length} open · scanned 42s ago
        </span>
      </div>

      <div style={{ display: "flex", gap: 2, background: t.panel, padding: 2, borderRadius: 7, marginTop: 12, width: "fit-content" }}>
        {(["all", "high", "medium", "low"] as const).map((f) => (
          <button
            key={f}
            aria-label={`Filter ${f} severity`}
            onClick={() => setFilter(f)}
            style={{
              border: 0,
              borderRadius: 5,
              padding: "3px 8px",
              fontSize: 10,
              fontFamily: MONO,
              cursor: "pointer",
              background: filter === f ? t.bg : "transparent",
              color: filter === f ? t.ink : t.muted,
              boxShadow: filter === f ? "0 1px 2px rgba(0,0,0,.08)" : "none",
            }}
          >
            {f}
          </button>
        ))}
      </div>

      <div style={{ display: "grid", marginTop: 8 }}>
        {visible.length === 0 && (
          <div style={{ padding: "22px 0", textAlign: "center", fontSize: 11.5, color: t.muted }}>No anomalies at this severity. Nice and quiet.</div>
        )}
        {visible.map((a) => {
          const c = color(a.severity);
          const isOpen = open === a.id;
          const sMax = Math.max(...a.spark, 1);
          const sw = 56;
          const sh = 20;
          const pts = a.spark.map((v, i) => `${((i / (a.spark.length - 1)) * sw).toFixed(1)},${(sh - (v / sMax) * (sh - 3) - 1).toFixed(1)}`).join(" ");
          return (
            <div key={a.id} style={{ borderBottom: `1px solid ${t.line}` }}>
              <button
                aria-label={`Toggle ${a.metric} details`}
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : a.id)}
                style={{
                  all: "unset",
                  boxSizing: "border-box",
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: 9,
                  padding: "9px 0",
                  cursor: "pointer",
                }}
              >
                <span style={{ width: 3, alignSelf: "stretch", borderRadius: 2, background: c }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: MONO, fontSize: 11, color: t.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {a.metric}
                  </div>
                  <div style={{ display: "flex", gap: 6, marginTop: 3, fontSize: 9.5, fontFamily: MONO, color: t.muted }}>
                    <span style={{ color: c, textTransform: "uppercase", letterSpacing: "0.08em" }}>{a.severity}</span>
                    <span>·</span>
                    <span>{a.ts}</span>
                  </div>
                </div>
                <svg width={sw} height={sh} viewBox={`0 0 ${sw} ${sh}`} aria-hidden>
                  <polyline points={pts} fill="none" stroke={c} strokeWidth={1.4} strokeLinejoin="round" strokeLinecap="round" />
                </svg>
                <span
                  style={{
                    width: 50,
                    textAlign: "right",
                    fontFamily: MONO,
                    fontSize: 11.5,
                    fontWeight: 600,
                    color: c,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {a.deviation >= 0 ? "+" : "−"}
                  {Math.abs(a.deviation)}%
                </span>
              </button>
              {isOpen && (
                <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "0 0 10px 12px", fontSize: 10.5, color: t.ink2 }}>
                  <span style={{ flex: 1 }}>{a.note}</span>
                  <button
                    aria-label={`Dismiss ${a.metric}`}
                    onClick={() => setDismissed((d) => [...d, a.id])}
                    style={{
                      border: `1px solid ${t.line}`,
                      background: t.panel,
                      color: t.ink2,
                      borderRadius: 6,
                      padding: "2px 8px",
                      fontSize: 10,
                      cursor: "pointer",
                    }}
                  >
                    Dismiss
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 11, fontSize: 10.5, color: t.muted }}>
        Baseline: 28-day rolling mean ± 3σ · deviation vs expected
      </div>
      <style>{`@keyframes awpulse{0%,100%{opacity:1}50%{opacity:.4}}`}</style>
    </div>
  );
}
