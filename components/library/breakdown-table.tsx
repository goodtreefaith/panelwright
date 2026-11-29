"use client";

// Breakdown Table — single file, no dependencies besides React 18+.
// Copy this file into your app as components/breakdown-table.tsx and render <BreakdownTable />.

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

type Row = { segment: string; sessions: number; conv: number; revenue: number };
type Key = "sessions" | "conv" | "revenue";

const ROWS: Row[] = [
  { segment: "Organic search", sessions: 14260, conv: 3.8, revenue: 48200 },
  { segment: "Direct", sessions: 18420, conv: 2.9, revenue: 41700 },
  { segment: "Paid search", sessions: 6120, conv: 4.6, revenue: 36900 },
  { segment: "Email", sessions: 3340, conv: 6.2, revenue: 24300 },
  { segment: "Referral", sessions: 6840, conv: 2.1, revenue: 11800 },
  { segment: "Social", sessions: 4310, conv: 1.4, revenue: 5200 },
];

export default function BreakdownTable({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [key, setKey] = useState<Key>("revenue");
  const [dir, setDir] = useState<"desc" | "asc">("desc");
  const [hover, setHover] = useState<string | null>(null);

  const rows = [...ROWS].sort((a, b) => (dir === "desc" ? b[key] - a[key] : a[key] - b[key]));
  const totalSessions = ROWS.reduce((s, r) => s + r.sessions, 0);
  const totalRevenue = ROWS.reduce((s, r) => s + r.revenue, 0);
  const totalConv = ROWS.reduce((s, r) => s + r.sessions * r.conv, 0) / (totalSessions || 1);
  const maxRev = Math.max(...ROWS.map((r) => r.revenue), 1);

  const onSort = (k: Key) => {
    if (k === key) setDir((d) => (d === "desc" ? "asc" : "desc"));
    else {
      setKey(k);
      setDir("desc");
    }
  };

  const cols: { k: Key; label: string; width: number }[] = [
    { k: "sessions", label: "Sessions", width: 62 },
    { k: "conv", label: "Conv.", width: 46 },
    { k: "revenue", label: "Revenue", width: 62 },
  ];

  return (
    <div
      style={{
        width: 372,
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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Channel breakdown</div>
        <div style={{ marginLeft: "auto", fontSize: 10, color: t.muted }}>Nov 1 – Nov 29</div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          marginTop: 12,
          padding: "0 6px 6px",
          borderBottom: `1px solid ${t.line}`,
          fontSize: 9.5,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          fontFamily: MONO,
        }}
      >
        <span style={{ flex: 1, color: t.muted }}>Segment</span>
        {cols.map((c) => (
          <button
            key={c.k}
            aria-label={`Sort by ${c.label}`}
            onClick={() => onSort(c.k)}
            style={{
              all: "unset",
              cursor: "pointer",
              width: c.width,
              textAlign: "right",
              color: key === c.k ? t.ink : t.muted,
              fontWeight: key === c.k ? 600 : 400,
              letterSpacing: "inherit",
            }}
          >
            {c.label}
            {key === c.k ? (dir === "desc" ? " ↓" : " ↑") : ""}
          </button>
        ))}
      </div>

      <div style={{ display: "grid" }}>
        {rows.map((r) => {
          const active = hover === r.segment;
          return (
            <div
              key={r.segment}
              onMouseEnter={() => setHover(r.segment)}
              onMouseLeave={() => setHover(null)}
              style={{
                position: "relative",
                display: "flex",
                alignItems: "center",
                padding: "8px 6px",
                borderBottom: `1px solid ${t.line}`,
                background: active ? t.panel : "transparent",
                transition: "background .12s ease",
              }}
            >
              <span
                aria-hidden
                style={{
                  position: "absolute",
                  left: 0,
                  bottom: -1,
                  height: 2,
                  width: `${(r.revenue / maxRev) * 100}%`,
                  background: t.accent,
                  opacity: active ? 0.9 : 0.35,
                  borderRadius: 2,
                }}
              />
              <span style={{ flex: 1, fontSize: 11.5, color: t.ink, fontWeight: 500 }}>{r.segment}</span>
              <span style={{ width: 62, textAlign: "right", fontFamily: MONO, fontSize: 10.5, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>
                {r.sessions.toLocaleString()}
              </span>
              <span
                style={{
                  width: 46,
                  textAlign: "right",
                  fontFamily: MONO,
                  fontSize: 10.5,
                  color: r.conv >= totalConv ? t.ok : t.muted,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {r.conv.toFixed(1)}%
              </span>
              <span style={{ width: 62, textAlign: "right", fontFamily: MONO, fontSize: 10.5, color: t.ink, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
                ${(r.revenue / 1000).toFixed(1)}k
              </span>
            </div>
          );
        })}
        <div style={{ display: "flex", alignItems: "center", padding: "9px 6px 2px", background: "transparent" }}>
          <span style={{ flex: 1, fontSize: 10, fontFamily: MONO, letterSpacing: "0.1em", textTransform: "uppercase", color: t.muted }}>Total</span>
          <span style={{ width: 62, textAlign: "right", fontFamily: MONO, fontSize: 11, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
            {totalSessions.toLocaleString()}
          </span>
          <span style={{ width: 46, textAlign: "right", fontFamily: MONO, fontSize: 11, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
            {totalConv.toFixed(1)}%
          </span>
          <span style={{ width: 62, textAlign: "right", fontFamily: MONO, fontSize: 11, fontWeight: 600, color: t.accent, fontVariantNumeric: "tabular-nums" }}>
            ${(totalRevenue / 1000).toFixed(1)}k
          </span>
        </div>
      </div>

      <div style={{ marginTop: 11, fontSize: 10.5, color: t.muted }}>
        Green conversion = above the blended {totalConv.toFixed(1)}% · underline = revenue share
      </div>
    </div>
  );
}
