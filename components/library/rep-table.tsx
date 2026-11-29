"use client";

// Sales Rep Table — single file, no dependencies besides React 18+.
// Copy this file into your app as components/rep-table.tsx and render <RepTable />.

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

type Member = { name: string; hue: number; calls: number; demos: number; closed: number; revenue: number };
type SortKey = "revenue" | "closed" | "demos" | "calls";

const MEMBERS: Member[] = [
  { name: "Elena Vasquez", hue: 340, calls: 142, demos: 31, closed: 11, revenue: 48200 },
  { name: "Dev Patel", hue: 212, calls: 168, demos: 27, closed: 9, revenue: 39500 },
  { name: "Hannah Brooks", hue: 36, calls: 121, demos: 24, closed: 8, revenue: 33900 },
  { name: "Tomás Rivera", hue: 150, calls: 133, demos: 19, closed: 5, revenue: 21400 },
  { name: "Aisha Khan", hue: 14, calls: 97, demos: 16, closed: 4, revenue: 17100 },
];

const COLS: { key: SortKey; label: string }[] = [
  { key: "calls", label: "Calls" },
  { key: "demos", label: "Demos" },
  { key: "closed", label: "Won" },
  { key: "revenue", label: "Revenue" },
];

const initials = (n: string) => n.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
const money = (n: number) => `$${(n / 1000).toFixed(1)}k`;

export default function RepTable({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [sort, setSort] = useState<SortKey>("revenue");

  const rows = [...MEMBERS].sort((a, b) => b[sort] - a[sort]);
  const total = MEMBERS.reduce(
    (acc, m) => ({ calls: acc.calls + m.calls, demos: acc.demos + m.demos, closed: acc.closed + m.closed, revenue: acc.revenue + m.revenue }),
    { calls: 0, demos: 0, closed: 0, revenue: 0 },
  );
  const grid = "18px 1fr 36px 36px 30px 54px";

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
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 12.5, fontWeight: 600 }}>Sales team, November</div>
        <span style={{ marginLeft: "auto", fontSize: 10.5, color: t.muted }}>Sorted by {COLS.find((c) => c.key === sort)?.label.toLowerCase()}</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: grid, columnGap: 6, alignItems: "center", marginTop: 12, paddingBottom: 6, borderBottom: `1px solid ${t.line}` }}>
        <span style={{ fontSize: 9, fontFamily: MONO, color: t.muted }}>#</span>
        <span style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Rep</span>
        {COLS.map((c) => (
          <button
            key={c.key}
            aria-label={`Sort by ${c.label}`}
            onClick={() => setSort(c.key)}
            style={{ border: 0, background: "transparent", padding: 0, textAlign: "right", cursor: "pointer", fontSize: 9, letterSpacing: "0.08em", textTransform: "uppercase", fontFamily: MONO, color: sort === c.key ? t.ink : t.muted, fontWeight: sort === c.key ? 700 : 400, display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 2, minHeight: 24, minWidth: 24 }}
          >
            {c.label}
            {sort === c.key && (
              <svg width="7" height="7" viewBox="0 0 10 10" fill="currentColor" aria-hidden="true">
                <path d="M5 9L1 2h8z" />
              </svg>
            )}
          </button>
        ))}
      </div>

      {rows.map((m, i) => (
        <div
          key={m.name}
          style={{
            display: "grid",
            gridTemplateColumns: grid,
            columnGap: 6,
            alignItems: "center",
            padding: "8px 0",
            borderBottom: `1px solid ${t.line}`,
            fontFamily: MONO,
            fontVariantNumeric: "tabular-nums",
            fontSize: 11,
          }}
        >
          <span style={{ fontSize: 10, color: i === 0 ? t.accent : t.muted, fontWeight: i === 0 ? 700 : 400 }}>{i + 1}</span>
          <div style={{ display: "flex", alignItems: "center", gap: 7, minWidth: 0, fontFamily: SANS }}>
            <span style={{ width: 22, height: 22, borderRadius: 999, background: `hsl(${m.hue} 48% 52%)`, color: "#fff", display: "grid", placeItems: "center", fontSize: 8.5, fontWeight: 700, flexShrink: 0 }}>
              {initials(m.name)}
            </span>
            <span style={{ fontSize: 11.5, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{m.name.split(" ")[0]}</span>
          </div>
          <span style={{ textAlign: "right", color: sort === "calls" ? t.ink : t.ink2 }}>{m.calls}</span>
          <span style={{ textAlign: "right", color: sort === "demos" ? t.ink : t.ink2 }}>{m.demos}</span>
          <span style={{ textAlign: "right", color: sort === "closed" ? t.ink : t.ink2 }}>{m.closed}</span>
          <span style={{ textAlign: "right", color: sort === "revenue" ? t.ink : t.ink2, fontWeight: sort === "revenue" ? 600 : 400 }}>{money(m.revenue)}</span>
        </div>
      ))}

      <div style={{ display: "grid", gridTemplateColumns: grid, columnGap: 6, alignItems: "center", paddingTop: 9, fontFamily: MONO, fontVariantNumeric: "tabular-nums", fontSize: 11, fontWeight: 700 }}>
        <span />
        <span style={{ fontFamily: SANS, fontSize: 11.5 }}>Team total</span>
        <span style={{ textAlign: "right" }}>{total.calls}</span>
        <span style={{ textAlign: "right" }}>{total.demos}</span>
        <span style={{ textAlign: "right" }}>{total.closed}</span>
        <span style={{ textAlign: "right" }}>{money(total.revenue)}</span>
      </div>
    </div>
  );
}
