"use client";

// Creator Stats — single file, no dependencies besides React 18+.
// Copy this file into your app as components/creator-stats.tsx and render <CreatorStats />.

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

type Range = "7d" | "30d";

const SERIES: Record<Range, number[]> = {
  "7d": [820, 910, 880, 1040, 1190, 1130, 1320],
  "30d": [410, 460, 430, 520, 580, 540, 610, 650, 600, 720, 760, 700, 790, 830, 810, 880, 940, 900, 980, 1040, 990, 1080, 1130, 1100, 1190, 1240, 1180, 1260, 1300, 1320],
};

const STATS: Record<Range, { followers: number; delta: number; engage: number; engDelta: number; earn: number; earnDelta: number }> = {
  "7d": { followers: 48210, delta: 1.8, engage: 6.4, engDelta: 0.7, earn: 1284, earnDelta: 9.2 },
  "30d": { followers: 48210, delta: 7.4, engage: 5.9, engDelta: -0.3, earn: 5160, earnDelta: 14.6 },
};

export default function CreatorStats({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [range, setRange] = useState<Range>("7d");
  const [hover, setHover] = useState<number | null>(null);

  const data = SERIES[range];
  const s = STATS[range];
  const W = 308;
  const H = 54;
  const lo = Math.min(...data);
  const hi = Math.max(...data);
  const span = hi - lo || 1;
  const pts = data.map((v, i): [number, number] => [(i / (data.length - 1 || 1)) * W, H - 4 - ((v - lo) / span) * (H - 10)]);
  const line = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  const area = `${line} L${W} ${H} L0 ${H} Z`;
  const hi2 = hover ?? data.length - 1;

  const delta = (v: number) => (
    <span style={{ fontSize: 9.5, fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: v >= 0 ? t.ok : t.bad, display: "inline-flex", alignItems: "center", gap: 3 }}>
      <svg width="7" height="7" viewBox="0 0 10 10" fill="currentColor" aria-hidden="true">
        <path d={v >= 0 ? "M5 1l4 7H1z" : "M5 9L1 2h8z"} />
      </svg>
      {Math.abs(v).toFixed(1)}%
    </span>
  );

  return (
    <div
      style={{
        width: 340,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 26, height: 26, borderRadius: 999, background: "hsl(14 70% 56%)", color: "#fff", display: "grid", placeItems: "center", fontSize: 9.5, fontWeight: 700 }}>NB</div>
        <div style={{ fontSize: 12.5, fontWeight: 600 }}>Nia Boateng</div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 2, padding: 2, border: `1px solid ${t.line}`, borderRadius: 7, background: t.panel }}>
          {(["7d", "30d"] as Range[]).map((r) => (
            <button
              key={r}
              aria-label={`Show last ${r}`}
              onClick={() => {
                setRange(r);
                setHover(null);
              }}
              style={{ border: 0, borderRadius: 5, padding: "2px 8px", fontSize: 10, fontFamily: MONO, cursor: "pointer", background: range === r ? t.bg : "transparent", color: range === r ? t.ink : t.muted, boxShadow: range === r ? `0 0 0 1px ${t.line}` : "none" }}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 14 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{s.followers.toLocaleString()}</span>
        <span style={{ fontSize: 11, color: t.muted }}>followers</span>
        <span style={{ marginLeft: "auto" }}>{delta(s.delta)}</span>
      </div>

      <div style={{ position: "relative", marginTop: 8 }}>
        <svg
          width="100%"
          viewBox={`0 0 ${W} ${H}`}
          style={{ display: "block", overflow: "visible" }}
          onMouseLeave={() => setHover(null)}
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            const x = ((e.clientX - r.left) / (r.width || 1)) * (data.length - 1);
            setHover(Math.max(0, Math.min(data.length - 1, Math.round(x))));
          }}
        >
          <defs>
            <linearGradient id="csfill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={t.accent} stopOpacity="0.22" />
              <stop offset="100%" stopColor={t.accent} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={area} fill="url(#csfill)" />
          <path d={line} fill="none" stroke={t.accent} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />
          <circle cx={pts[hi2][0]} cy={pts[hi2][1]} r="3.5" fill={t.bg} stroke={t.accent} strokeWidth="2" />
        </svg>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4, fontSize: 9.5, fontFamily: MONO, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
          <span>{range === "7d" ? "Nov 22" : "Oct 31"}</span>
          <span style={{ color: t.ink2 }}>+{data[hi2].toLocaleString()} new follows</span>
          <span>Nov 29</span>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 13 }}>
        {[
          { label: "Engagement", value: `${s.engage.toFixed(1)}%`, d: s.engDelta },
          { label: "Earnings", value: `$${s.earn.toLocaleString()}`, d: s.earnDelta },
        ].map((m) => (
          <div key={m.label} style={{ padding: "9px 10px", background: t.panel, border: `1px solid ${t.line}`, borderRadius: 9 }}>
            <div style={{ fontSize: 9, letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>{m.label}</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 3 }}>
              <span style={{ fontSize: 16, fontWeight: 600, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{m.value}</span>
              {delta(m.d)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
