"use client";

// Feature Adoption — single file, no dependencies besides React 18+.
// Copy this file into your app as components/feature-adoption.tsx and render <FeatureAdoption />.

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

type Feature = { name: string; adoption: number; trend: number; users: number; spark: number[] };

const FEATURES: Feature[] = [
  { name: "Dashboards", adoption: 87, trend: 2.1, users: 35852, spark: [80, 81, 83, 84, 85, 86, 87] },
  { name: "Saved views", adoption: 64, trend: 6.4, users: 26372, spark: [52, 54, 56, 58, 60, 62, 64] },
  { name: "Slack alerts", adoption: 48, trend: 0.3, users: 19779, spark: [47, 48, 47, 48, 48, 47, 48] },
  { name: "API keys", adoption: 36, trend: 4.8, users: 14834, spark: [28, 29, 31, 32, 33, 35, 36] },
  { name: "SSO / SAML", adoption: 22, trend: -1.2, users: 9065, spark: [25, 25, 24, 24, 23, 23, 22] },
  { name: "Custom reports", adoption: 17, trend: -3.5, users: 7005, spark: [23, 22, 21, 20, 19, 18, 17] },
];

export default function FeatureAdoption({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [sel, setSel] = useState<string>("Saved views");
  const [asc, setAsc] = useState(false);

  const rows = [...FEATURES].sort((a, b) => (asc ? a.adoption - b.adoption : b.adoption - a.adoption));
  const current = FEATURES.find((f) => f.name === sel) ?? FEATURES[0];
  const rising = FEATURES.filter((f) => f.trend > 0).length;

  const arrow = (d: number) => (d > 0.5 ? "↗" : d < -0.5 ? "↘" : "→");
  const arrowColor = (d: number) => (d > 0.5 ? t.ok : d < -0.5 ? t.bad : t.muted);

  return (
    <div
      style={{
        width: 348,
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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Feature adoption</div>
        <button
          aria-label="Reverse sort order"
          onClick={() => setAsc((v) => !v)}
          style={{ marginLeft: "auto", border: 0, background: "transparent", cursor: "pointer", fontSize: 10, color: t.muted, fontFamily: MONO, padding: 0 }}
        >
          {asc ? "lowest first ↑" : "highest first ↓"}
        </button>
      </div>
      <div style={{ fontSize: 10.5, color: t.muted, marginTop: 2 }}>
        % of 41,206 monthly actives · <b style={{ color: t.ok, fontWeight: 600 }}>{rising}</b> of {FEATURES.length} trending up
      </div>

      <div style={{ display: "grid", gap: 3, marginTop: 12 }}>
        {rows.map((f) => {
          const isSel = sel === f.name;
          return (
            <button
              key={f.name}
              aria-label={`Select ${f.name}`}
              onClick={() => setSel(f.name)}
              style={{
                all: "unset",
                boxSizing: "border-box",
                cursor: "pointer",
                padding: "7px 8px",
                borderRadius: 8,
                background: isSel ? t.panel : "transparent",
                transition: "background .12s ease",
              }}
            >
              <div style={{ display: "flex", alignItems: "baseline", fontSize: 11.5 }}>
                <span style={{ color: isSel ? t.ink : t.ink2, fontWeight: isSel ? 600 : 450 }}>{f.name}</span>
                <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 11, color: t.ink, fontVariantNumeric: "tabular-nums" }}>{f.adoption}%</span>
                <span style={{ width: 52, textAlign: "right", fontFamily: MONO, fontSize: 10, color: arrowColor(f.trend), fontVariantNumeric: "tabular-nums" }}>
                  {arrow(f.trend)} {f.trend >= 0 ? "+" : "−"}
                  {Math.abs(f.trend).toFixed(1)}
                </span>
              </div>
              <div style={{ height: 5, borderRadius: 999, background: t.line, marginTop: 6, overflow: "hidden" }}>
                <div
                  style={{
                    width: `${f.adoption}%`,
                    height: "100%",
                    borderRadius: 999,
                    background: isSel ? t.accent : t.ink2,
                    opacity: isSel ? 1 : 0.4,
                    transition: "width .3s ease, opacity .12s ease",
                  }}
                />
              </div>
            </button>
          );
        })}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 12, paddingTop: 11, borderTop: `1px solid ${t.line}` }}>
        <div style={{ fontSize: 10.5, color: t.muted }}>
          <b style={{ color: t.ink2, fontWeight: 550 }}>{current.name}</b>
          <div style={{ fontFamily: MONO, fontSize: 10, marginTop: 2, fontVariantNumeric: "tabular-nums" }}>{current.users.toLocaleString()} users</div>
        </div>
        <svg width={120} height={26} viewBox="0 0 120 26" style={{ marginLeft: "auto" }} aria-hidden>
          {(() => {
            const min = Math.min(...current.spark);
            const max = Math.max(...current.spark);
            const pts = current.spark.map((v, i) => `${((i / (current.spark.length - 1)) * 120).toFixed(1)},${(23 - ((v - min) / (max - min || 1)) * 20).toFixed(1)}`);
            const c = arrowColor(current.trend) === t.muted ? t.accent : arrowColor(current.trend);
            return <polyline points={pts.join(" ")} fill="none" stroke={c} strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round" />;
          })()}
        </svg>
        <span style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted }}>7 wks</span>
      </div>
    </div>
  );
}
