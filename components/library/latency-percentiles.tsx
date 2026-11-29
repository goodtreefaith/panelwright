"use client";

// Latency Percentiles — single file, no dependencies besides React 18+.
// Copy this file into your app as components/latency-percentiles.tsx and render <LatencyPercentiles />.

import { useState } from "react";

const THEME = {
  light: {
    bg: "#ffffff", panel: "#f7f6f3", ink: "#141312", ink2: "#4a4741",
    muted: "#8a857c", line: "#e4e0d8", accent: "#4b5bd6", ok: "#1f8a5b",
    warn: "#b8791a", bad: "#c0453a",
  },
  dark: {
    bg: "#171716", panel: "#201f1e", ink: "#f4f2ed", ink2: "#c4c0b8",
    muted: "#8a857c", line: "#2e2c29", accent: "#8b95ff", ok: "#4ecf9a",
    warn: "#e0ac54", bad: "#f07d70",
  },
};

const MONO = "ui-monospace, monospace";
const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';

type P = { label: string; ms: number; delta: number };

const SLO_MS = 800;
const AXIS_MAX = 2000;

const DATA: Record<string, P[]> = {
  "1h": [
    { label: "p50", ms: 142, delta: -4 },
    { label: "p90", ms: 388, delta: 6 },
    { label: "p99", ms: 904, delta: 18 },
    { label: "p999", ms: 1720, delta: 31 },
  ],
  "24h": [
    { label: "p50", ms: 138, delta: -1 },
    { label: "p90", ms: 361, delta: 2 },
    { label: "p99", ms: 742, delta: 5 },
    { label: "p999", ms: 1480, delta: 9 },
  ],
};

export default function LatencyPercentiles({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [range, setRange] = useState<"1h" | "24h">("1h");
  const rows = DATA[range];
  const breach = rows.filter((r) => r.ms > SLO_MS).length;

  const color = (ms: number) => (ms > SLO_MS ? t.bad : ms > SLO_MS * 0.75 ? t.warn : t.accent);

  return (
    <div
      style={{
        width: 360,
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
        <span style={{ fontWeight: 600, fontSize: 13 }}>Latency</span>
        <span style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted, border: `1px solid ${t.line}`, borderRadius: 4, padding: "1px 5px" }}>
          GET /v1/search
        </span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 3 }}>
          {(["1h", "24h"] as const).map((r) => (
            <button
              key={r}
              aria-label={`Show last ${r}`}
              onClick={() => setRange(r)}
              style={{
                border: `1px solid ${range === r ? t.ink : t.line}`,
                background: range === r ? t.ink : "transparent",
                color: range === r ? t.bg : t.muted,
                borderRadius: 5,
                fontSize: 9.5,
                padding: "2px 7px",
                fontFamily: MONO,
                cursor: "pointer",
              }}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 18 }}>
        <div style={{ display: "grid", gap: 14 }}>
          {rows.map((r) => {
            const c = color(r.ms);
            return (
              <div key={r.label} style={{ display: "grid", gridTemplateColumns: "34px 1fr 58px", alignItems: "center", gap: 10 }}>
                <span style={{ fontFamily: MONO, fontSize: 11, fontWeight: 600 }}>{r.label}</span>
                <div style={{ height: 10, borderRadius: 999, background: t.panel, overflow: "hidden" }}>
                  <div style={{ width: `${Math.min(100, (r.ms / AXIS_MAX) * 100)}%`, height: "100%", background: c, borderRadius: 999, transition: "width .25s" }} />
                </div>
                <div style={{ textAlign: "right", fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: r.ms > SLO_MS ? t.bad : t.ink }}>{r.ms}</span>
                  <span style={{ fontSize: 9.5, color: t.muted }}> ms</span>
                </div>
              </div>
            );
          })}
        </div>
        <div
          style={{
            position: "absolute",
            top: -10,
            bottom: -4,
            left: `calc(44px + (100% - 44px - 68px) * ${SLO_MS / AXIS_MAX})`,
            borderLeft: `1.5px dashed ${t.bad}`,
            pointerEvents: "none",
          }}
        >
          <span style={{ position: "absolute", top: -9, left: 4, fontFamily: MONO, fontSize: 9, color: t.bad, whiteSpace: "nowrap" }}>SLO {SLO_MS}ms</span>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginTop: 16, paddingTop: 12, borderTop: `1px solid ${t.line}` }}>
        {rows.map((r) => (
          <div key={r.label}>
            <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>{r.label} Δ</div>
            <div style={{ marginTop: 3, fontFamily: MONO, fontSize: 11.5, fontWeight: 600, color: r.delta > 10 ? t.bad : r.delta > 0 ? t.warn : t.ok, fontVariantNumeric: "tabular-nums" }}>
              {r.delta > 0 ? "+" : r.delta < 0 ? "−" : ""}
              {Math.abs(r.delta)}%
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 10, fontFamily: MONO, fontSize: 10, color: breach ? t.bad : t.ok }}>
        {breach ? `${breach} percentile${breach > 1 ? "s" : ""} above SLO` : "All percentiles within SLO"}
      </div>
    </div>
  );
}
