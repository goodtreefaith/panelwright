"use client";

// CDN Cache — single file, no dependencies besides React 18+.
// Copy this file into your app as components/cdn-cache.tsx and render <CdnCache />.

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

type Edge = { code: string; name: string; hit: number; reqs: number };

const EDGES: Edge[] = [
  { code: "iad", name: "Virginia", hit: 97.4, reqs: 4.8 },
  { code: "fra", name: "Frankfurt", hit: 95.1, reqs: 3.2 },
  { code: "sin", name: "Singapore", hit: 92.8, reqs: 2.6 },
  { code: "gru", name: "São Paulo", hit: 84.3, reqs: 1.1 },
  { code: "syd", name: "Sydney", hit: 71.6, reqs: 0.7 },
];

export default function CdnCache({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<string | null>(null);

  const totalReqs = EDGES.reduce((a, e) => a + e.reqs, 0);
  const overall = EDGES.reduce((a, e) => a + e.hit * e.reqs, 0) / (totalReqs || 1);

  const R = 38;
  const C = 2 * Math.PI * R;
  const color = (h: number) => (h >= 90 ? t.ok : h >= 80 ? t.warn : t.bad);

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
        <span style={{ fontWeight: 600, fontSize: 13 }}>CDN cache</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.muted }}>last 24h</span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 14 }}>
        <svg width="96" height="96" viewBox="0 0 96 96" style={{ flexShrink: 0 }}>
          <circle cx="48" cy="48" r={R} fill="none" stroke={t.panel} strokeWidth="9" />
          <circle cx="48" cy="48" r={R} fill="none" stroke={t.line} strokeWidth="9" opacity="0.6" />
          <circle
            cx="48"
            cy="48"
            r={R}
            fill="none"
            stroke={t.accent}
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={`${(overall / 100) * C} ${C}`}
            transform="rotate(-90 48 48)"
          />
          <text x="48" y="50" textAnchor="middle" fontSize="19" fontWeight="600" fill={t.ink} fontFamily={SANS} style={{ fontVariantNumeric: "tabular-nums" }}>
            {overall.toFixed(1)}%
          </text>
          <text x="48" y="63" textAnchor="middle" fontSize="8" fill={t.muted} fontFamily={MONO} letterSpacing="1">
            HIT RATIO
          </text>
        </svg>

        <div style={{ display: "grid", gap: 10, flex: 1 }}>
          <div>
            <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Bandwidth saved</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginTop: 2 }}>
              <span style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums" }}>18.6</span>
              <span style={{ fontFamily: MONO, fontSize: 10.5, color: t.muted }}>TB</span>
              <span style={{ marginLeft: 6, fontFamily: MONO, fontSize: 10, color: t.ok }}>$1,490</span>
            </div>
          </div>
          <div style={{ fontFamily: MONO, fontSize: 10, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
            {totalReqs.toFixed(1)}M requests · {(totalReqs * (1 - overall / 100)).toFixed(2)}M origin fetches
          </div>
        </div>
      </div>

      <div style={{ marginTop: 14, paddingTop: 6, borderTop: `1px solid ${t.line}` }}>
        {EDGES.map((e) => (
          <div
            key={e.code}
            onMouseEnter={() => setHover(e.code)}
            onMouseLeave={() => setHover(null)}
            style={{
              display: "grid",
              gridTemplateColumns: "34px 1fr 46px",
              alignItems: "center",
              gap: 10,
              padding: "6px 0",
              opacity: hover && hover !== e.code ? 0.5 : 1,
              transition: "opacity .12s",
            }}
          >
            <span style={{ fontFamily: MONO, fontSize: 11, fontWeight: 600, textTransform: "uppercase" }}>{e.code}</span>
            <div>
              <div style={{ height: 5, borderRadius: 999, background: t.panel, overflow: "hidden" }}>
                <div style={{ width: `${e.hit}%`, height: "100%", background: color(e.hit), borderRadius: 999 }} />
              </div>
              {hover === e.code && (
                <div style={{ marginTop: 3, fontFamily: MONO, fontSize: 9, color: t.muted }}>
                  {e.name} · {e.reqs}M req
                </div>
              )}
            </div>
            <span style={{ textAlign: "right", fontFamily: MONO, fontSize: 10.5, color: color(e.hit), fontVariantNumeric: "tabular-nums" }}>{e.hit.toFixed(1)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
