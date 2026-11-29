"use client";

// Feature Adoption — single file, no dependencies besides React 18+.
// Copy this file into your app as components/feature-adoption.tsx and render <FeatureAdoption />.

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

type Feature = { name: string; adoption: number; trend: number; users: number; spark: number[] };

const FEATURES: Feature[] = [
  { name: "Dashboards", adoption: 87, trend: 2.1, users: 35852, spark: [80, 81, 83, 84, 85, 86, 87] },
  { name: "Saved views", adoption: 64, trend: 6.4, users: 26372, spark: [52, 54, 56, 58, 60, 62, 64] },
  { name: "Slack alerts", adoption: 48, trend: 0.3, users: 19779, spark: [47, 48, 47, 48, 48, 47, 48] },
  { name: "API keys", adoption: 36, trend: 4.8, users: 14834, spark: [28, 29, 31, 32, 33, 35, 36] },
  { name: "SSO / SAML", adoption: 22, trend: -1.2, users: 9065, spark: [25, 25, 24, 24, 23, 23, 22] },
  { name: "Custom reports", adoption: 17, trend: -3.5, users: 7005, spark: [23, 22, 21, 20, 19, 18, 17] },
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

export default function FeatureAdoption({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [sel, setSel] = useState<string>("Saved views");
  const [asc, setAsc] = useState(false);

  const rows = [...FEATURES].sort((a, b) => (asc ? a.adoption - b.adoption : b.adoption - a.adoption));
  const current = FEATURES.find((f) => f.name === sel) ?? FEATURES[0];
  const rising = FEATURES.filter((f) => f.trend > 0).length;

  const arrowDeg = (d: number) => (d > 0.5 ? 45 : d < -0.5 ? 135 : 90);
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
                  <Arrow deg={arrowDeg(f.trend)} /> {f.trend >= 0 ? "+" : "−"}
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
