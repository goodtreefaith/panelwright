"use client";

// Follower Growth — single file, no dependencies besides React 18+.
// Copy this file into your app as components/follower-growth.tsx and render <FollowerGrowth />.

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
const DATA: Record<Range, { pts: number[]; gained: number; lost: number; start: number }> = {
  "7d": { pts: [12480, 12512, 12560, 12544, 12630, 12702, 12790], gained: 372, lost: 62, start: 12480 },
  "30d": { pts: [11420, 11510, 11590, 11540, 11700, 11820, 11960, 12020, 12180, 12310, 12290, 12480, 12610, 12790], gained: 1684, lost: 314, start: 11420 },
};

export default function FollowerGrowth({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [range, setRange] = useState<Range>("7d");
  const [hover, setHover] = useState<number | null>(null);
  const d = DATA[range];
  const W = 308;
  const H = 86;
  const min = Math.min(...d.pts);
  const max = Math.max(...d.pts);
  const span = max - min || 1;
  const xs = d.pts.map((_, i) => (i / (d.pts.length - 1 || 1)) * W);
  const ys = d.pts.map((v) => H - 6 - ((v - min) / span) * (H - 18));
  const line = xs.map((x, i) => `${i ? "L" : "M"}${x.toFixed(1)},${ys[i].toFixed(1)}`).join(" ");
  const area = `${line} L${W},${H} L0,${H} Z`;
  const idx = hover ?? d.pts.length - 1;
  const net = d.gained - d.lost;
  const pct = (net / (d.start || 1)) * 100;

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
      <div style={{ display: "flex", alignItems: "center" }}>
        <span style={{ fontSize: 13, fontWeight: 600, letterSpacing: "-0.01em" }}>Followers</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 3 }}>
          {(["7d", "30d"] as Range[]).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              aria-label={`Show ${r}`}
              style={{ border: `1px solid ${range === r ? t.ink : t.line}`, background: range === r ? t.ink : "transparent", color: range === r ? t.bg : t.muted, borderRadius: 5, padding: "2px 7px", fontSize: 9.5, fontFamily: MONO, cursor: "pointer" }}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 6 }}>
        <span style={{ fontSize: 32, fontWeight: 700, letterSpacing: "-0.04em", fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{d.pts[idx].toLocaleString()}</span>
        <span style={{ fontSize: 11.5, fontWeight: 600, color: t.ok, fontFamily: MONO, fontVariantNumeric: "tabular-nums", display: "inline-flex", alignItems: "center", gap: 4 }}>
          <svg width="8" height="8" viewBox="0 0 10 10" fill="currentColor" aria-hidden="true">
            <path d="M5 1l4 7H1z" />
          </svg>
          {pct.toFixed(1)}%
        </span>
      </div>

      <svg
        width="100%"
        viewBox={`0 0 ${W} ${H}`}
        style={{ display: "block", marginTop: 10, overflow: "visible" }}
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const f = (e.clientX - r.left) / (r.width || 1);
          setHover(Math.max(0, Math.min(d.pts.length - 1, Math.round(f * (d.pts.length - 1)))));
        }}
      >
        <defs>
          <linearGradient id="fgfill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={t.accent} stopOpacity="0.28" />
            <stop offset="100%" stopColor={t.accent} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill="url(#fgfill)" />
        <path d={line} fill="none" stroke={t.accent} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        <line x1={xs[idx]} x2={xs[idx]} y1="0" y2={H} stroke={t.line} strokeDasharray="3 3" />
        <circle cx={xs[idx]} cy={ys[idx]} r="4" fill={t.bg} stroke={t.accent} strokeWidth="2" />
      </svg>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 14 }}>
        {[
          ["Gained", `+${d.gained.toLocaleString()}`, t.ok],
          ["Lost", `−${d.lost.toLocaleString()}`, t.bad],
          ["Net new", `+${net.toLocaleString()}`, t.ink],
        ].map(([l, v, c]) => (
          <div key={l} style={{ background: t.panel, border: `1px solid ${t.line}`, borderRadius: 9, padding: "7px 9px" }}>
            <div style={{ fontSize: 9.5, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>{l}</div>
            <div style={{ fontSize: 13.5, fontWeight: 650, fontFamily: MONO, fontVariantNumeric: "tabular-nums", color: c, marginTop: 2 }}>{v}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
