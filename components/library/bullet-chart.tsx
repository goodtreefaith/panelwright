"use client";

// Bullet Chart — single file, no dependencies besides React 18+.
// Copy this file into your app as components/bullet-chart.tsx and render <BulletChart />.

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

type Bullet = { label: string; sub: string; actual: number; target: number; bands: [number, number, number]; fmt: (n: number) => string };

const money = (n: number) => `$${n >= 1000 ? `${(n / 1000).toFixed(0)}k` : n}`;

const ROWS: Bullet[] = [
  { label: "Revenue", sub: "Q4 target $320k", actual: 284, target: 320, bands: [200, 280, 360], fmt: (n) => money(n * 1000) },
  { label: "New customers", sub: "Q4 target 180", actual: 196, target: 180, bands: [120, 160, 220], fmt: (n) => String(n) },
  { label: "Gross margin", sub: "Target 68%", actual: 61, target: 68, bands: [50, 62, 80], fmt: (n) => `${n}%` },
  { label: "NPS", sub: "Target 55", actual: 52, target: 55, bands: [30, 45, 70], fmt: (n) => String(n) },
];

export default function BulletChart({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<number | null>(null);
  const bandShades = [t.line, t.panel, t.bg];

  return (
    <div
      style={{
        width: 340,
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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Q4 scorecard</div>
        <span style={{ marginLeft: "auto", fontSize: 9.5, color: t.muted, fontFamily: MONO }}>actual vs target</span>
      </div>

      <div style={{ display: "grid", gap: 16, marginTop: 14 }}>
        {ROWS.map((r, i) => {
          const max = r.bands[2] || 1;
          const pct = (n: number) => `${(n / max) * 100}%`;
          const hit = r.actual >= r.target;
          const active = hover === i;
          return (
            <div
              key={r.label}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              style={{ opacity: hover === null || active ? 1 : 0.55, transition: "opacity 0.15s ease" }}
            >
              <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 500 }}>{r.label}</span>
                <span style={{ fontSize: 10, color: t.muted }}>{r.sub}</span>
                <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 12, fontVariantNumeric: "tabular-nums", color: hit ? t.ok : t.warn }}>
                  {r.fmt(r.actual)}
                </span>
              </div>
              <div style={{ position: "relative", height: 18, marginTop: 6, borderRadius: 3, overflow: "hidden", border: `1px solid ${t.line}` }}>
                {[2, 1, 0].map((b) => (
                  <div key={b} style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: pct(r.bands[b]), background: bandShades[b], opacity: b === 2 ? 0.5 : 1 }} />
                ))}
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 5,
                    height: 6,
                    width: pct(r.actual),
                    background: hit ? t.ok : t.accent,
                    borderRadius: "0 2px 2px 0",
                    transition: "width 0.4s ease",
                  }}
                />
                <div style={{ position: "absolute", left: pct(r.target), top: 2, bottom: 2, width: 2.5, marginLeft: -1, background: t.ink, borderRadius: 1 }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4, fontFamily: MONO, fontSize: 9, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
                <span>0</span>
                <span style={{ color: active ? t.ink2 : t.muted }}>
                  {hit ? "+" : "−"}{Math.abs(((r.actual - r.target) / (r.target || 1)) * 100).toFixed(1)}% vs target
                </span>
                <span>{r.fmt(max)}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", gap: 12, marginTop: 14, paddingTop: 10, borderTop: `1px solid ${t.line}`, fontSize: 10, color: t.muted }}>
        <span style={{ display: "flex", alignItems: "center", gap: 5 }}><span style={{ width: 12, height: 5, background: t.accent, borderRadius: 1 }} />Actual</span>
        <span style={{ display: "flex", alignItems: "center", gap: 5 }}><span style={{ width: 2.5, height: 11, background: t.ink }} />Target</span>
        <span style={{ display: "flex", alignItems: "center", gap: 5 }}><span style={{ width: 12, height: 8, background: t.line, borderRadius: 1 }} />Poor → good</span>
      </div>
    </div>
  );
}
