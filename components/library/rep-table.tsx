"use client";

// Sales Rep Table — single file, no dependencies besides React 18+.
// Copy this file into your app as components/rep-table.tsx and render <RepTable />.

import { useState } from "react";

type Accent = { h: number; s: number; v: number };

function kit(theme: "light" | "dark", a: Accent) {
  const A = (l: number, s = a.s * 100) => `hsl(${a.h} ${s}% ${l}%)`;
  const dark = theme === "dark";
  return {
    dark,
    bg: dark ? "#181818" : "#ffffff",
    raised: dark ? "#202020" : "#f6f6f5",
    sunken: dark ? "#141414" : "#fafafa",
    ink: dark ? "#f5f5f4" : "#101010",
    ink2: dark ? "#a3a3a1" : "#4a4a48",
    muted: dark ? "#6f6f6d" : "#8a8a86",
    line: dark ? "rgba(255,255,255,0.075)" : "rgba(0,0,0,0.085)",
    lineStrong: dark ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.16)",
    accent: A(dark ? 66 : 46),
    accentSoft: A(dark ? 22 : 92),
    accentGlow: `0 0 20px ${A(62)}55`,
    ok: dark ? "#3ddc97" : "#12855a",
    warn: dark ? "#f0b354" : "#a86a10",
    bad: dark ? "#f2705f" : "#bf4132",
  };
}

const SANS =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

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

export default function RepTable({
  theme = "dark",
  accent = { h: 27, s: 0.72, v: 0.95 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [sort, setSort] = useState<SortKey>("revenue");
  const rows = [...MEMBERS].sort((a, b) => b[sort] - a[sort]);
  const total = MEMBERS.reduce(
    (acc, m) => ({
      calls: acc.calls + m.calls,
      demos: acc.demos + m.demos,
      closed: acc.closed + m.closed,
      revenue: acc.revenue + m.revenue,
    }),
    { calls: 0, demos: 0, closed: 0, revenue: 0 },
  );
  const grid = "16px minmax(0,1fr) 38px 40px 30px 52px";
  const label = COLS.find((c) => c.key === sort)?.label.toLowerCase() ?? "revenue";

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 16,
        color: t.ink,
        fontFamily: SANS,
        boxSizing: "border-box",
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 80% at 50% -20%, ${t.accent}14, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M4 19V9M10 19V5M16 19v-7M22 19H2" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Sales team, November</span>
      </div>
      <div style={{ position: "relative", marginTop: 4, fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted, textTransform: "uppercase" }}>
        Sorted by {label}
      </div>

      <div style={{ position: "relative", display: "grid", gridTemplateColumns: grid, columnGap: 6, alignItems: "center", marginTop: 12, paddingBottom: 6, borderBottom: `1px solid ${t.line}` }}>
        <span style={{ fontSize: 9, fontFamily: MONO, color: t.muted }}>#</span>
        <span style={{ fontSize: 9, letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Rep</span>
        {COLS.map((c) => (
          <button
            key={c.key}
            aria-label={`Sort by ${c.label}`}
            onClick={() => setSort(c.key)}
            style={{
              border: 0,
              background: "transparent",
              padding: 0,
              textAlign: "right",
              cursor: "pointer",
              fontSize: 9,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              fontFamily: MONO,
              color: sort === c.key ? t.accent : t.muted,
              fontWeight: sort === c.key ? 700 : 500,
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-end",
              gap: 2,
            }}
          >
            {c.label}
            {sort === c.key && (
              <svg width="7" height="7" viewBox="0 0 10 10" fill="currentColor" aria-hidden>
                <path d="M5 8 1.5 3h7z" />
              </svg>
            )}
          </button>
        ))}
      </div>

      {rows.map((m, i) => (
        <div
          key={m.name}
          style={{
            position: "relative",
            display: "grid",
            gridTemplateColumns: grid,
            columnGap: 6,
            alignItems: "center",
            padding: "8px 0",
            borderBottom: `1px solid ${t.line}`,
            background: i === 0 ? t.accentSoft : "transparent",
            margin: "0 -6px",
            paddingLeft: 6,
            paddingRight: 6,
            borderRadius: i === 0 ? 8 : 0,
          }}
        >
          <span style={{ fontFamily: MONO, fontSize: 10, color: i === 0 ? t.accent : t.muted, fontWeight: i === 0 ? 700 : 500 }}>{i + 1}</span>
          <span style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}>
            <span
              style={{
                width: 22,
                height: 22,
                borderRadius: "50%",
                background: `hsl(${m.hue} 46% ${t.dark ? 58 : 46}%)`,
                color: t.dark ? "#14120c" : "#fff",
                display: "grid",
                placeItems: "center",
                fontSize: 8,
                fontWeight: 750,
                flexShrink: 0,
              }}
            >
              {initials(m.name)}
            </span>
            <span style={{ fontSize: 12, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.name.split(" ")[0]}</span>
          </span>
          <Num t={t} on={sort === "calls"}>{m.calls}</Num>
          <Num t={t} on={sort === "demos"}>{m.demos}</Num>
          <Num t={t} on={sort === "closed"}>{m.closed}</Num>
          <Num t={t} on={sort === "revenue"} strong>{money(m.revenue)}</Num>
        </div>
      ))}

      <div style={{ position: "relative", display: "grid", gridTemplateColumns: grid, columnGap: 6, alignItems: "center", paddingTop: 10, fontWeight: 700 }}>
        <span />
        <span style={{ fontSize: 12 }}>Team total</span>
        <Num t={t} on>{total.calls}</Num>
        <Num t={t} on>{total.demos}</Num>
        <Num t={t} on>{total.closed}</Num>
        <Num t={t} on strong>{money(total.revenue)}</Num>
      </div>
    </div>
  );
}

function Num({
  t,
  on,
  strong,
  children,
}: {
  t: ReturnType<typeof kit>;
  on: boolean;
  strong?: boolean;
  children: number | string;
}) {
  return (
    <span
      style={{
        textAlign: "right",
        fontFamily: MONO,
        fontSize: 11,
        fontVariantNumeric: "tabular-nums",
        color: on ? t.ink : t.ink2,
        fontWeight: strong && on ? 700 : 500,
      }}
    >
      {children}
    </span>
  );
}
