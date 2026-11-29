"use client";

// Segmented Tabs — single file, no dependencies besides React 18+.
// Copy this file into your app as components/segmented-tabs.tsx and render <SegmentedTabs />.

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

const SANS = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

type Filter = "all" | "open" | "review";
type Style = "pill" | "line" | "bubble";
type Row = { title: string; n: number; status: "open" | "review" };

const ROWS: Row[] = [
  { title: "Bump chart dependencies", n: 479, status: "open" },
  { title: "Live cursor presence", n: 472, status: "open" },
  { title: "Token usage meter", n: 465, status: "open" },
  { title: "Seat map focus order", n: 458, status: "review" },
  { title: "Dial inertia pass", n: 451, status: "review" },
  { title: "Shortcut capture", n: 444, status: "review" },
];

const COUNTS: Record<Filter, number> = { all: 128, open: 24, review: 6 };
const NOUN: Record<Filter, string> = { all: "total", open: "open", review: "in review" };

export default function SegmentedTabs({
  theme = "dark",
  accent = { h: 252, s: 0.46, v: 0.69 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [style, setStyle] = useState<Style>("pill");
  const [filter, setFilter] = useState<Filter>("open");
  const [active, setActive] = useState(479);

  const list = ROWS.filter((r) => filter === "all" || r.status === filter).slice(0, 3);
  const filters: { id: Filter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "open", label: "Open" },
    { id: "review", label: "In review" },
  ];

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
        position: "relative",
        overflow: "hidden",
        boxShadow: t.dark
          ? "0 1px 0 rgba(255,255,255,0.05) inset, 0 18px 40px -24px rgba(0,0,0,0.9)"
          : "0 1px 0 rgba(255,255,255,0.9) inset, 0 12px 28px -20px rgba(0,0,0,0.3)",
      }}
    >
      {t.dark && (
        <div aria-hidden style={{ position: "absolute", inset: 0, background: `radial-gradient(80% 70% at 80% 120%, ${t.accent}24, transparent 60%)`, pointerEvents: "none" }} />
      )}

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <circle cx="7" cy="7" r="2.2" />
          <circle cx="7" cy="17" r="2.2" />
          <path d="M9 8.2c2 .4 3.2 1.4 4.2 3.2L17 17" />
          <path d="M15 7h5M15 17h5" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Pull requests</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 1, padding: 2, borderRadius: 7, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
          {(["pill", "line", "bubble"] as const).map((s) => (
            <button
              key={s}
              type="button"
              aria-label={`${s} tabs`}
              aria-pressed={style === s}
              onClick={() => setStyle(s)}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 7px",
                font: "inherit",
                fontSize: 9.5,
                cursor: "pointer",
                textTransform: "capitalize",
                background: style === s ? t.raised : "transparent",
                color: style === s ? t.ink : t.muted,
                boxShadow: style === s ? `0 1px 0 ${t.lineStrong}` : "none",
              }}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 8, marginTop: 14 }}>
        <span style={{ fontSize: 32, fontWeight: 640, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums" }}>{COUNTS[filter]}</span>
        <span style={{ fontSize: 13, color: t.ink2 }}>{NOUN[filter]}</span>
      </div>

      <div
        role="tablist"
        aria-label="Filter pull requests"
        style={{
          position: "relative",
          display: "flex",
          gap: style === "bubble" ? 6 : 2,
          marginTop: 12,
          padding: style === "line" ? 0 : 3,
          borderRadius: style === "bubble" ? 0 : 999,
          background: style === "pill" ? (t.dark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)") : "transparent",
          borderBottom: style === "line" ? `1px solid ${t.line}` : "none",
        }}
      >
        {filters.map((f) => {
          const on = filter === f.id;
          const base = {
            border: 0,
            font: "inherit",
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            fontSize: 11.5,
          } as const;
          const look =
            style === "line"
              ? {
                  ...base,
                  background: "transparent",
                  color: on ? t.ink : t.muted,
                  padding: "6px 8px 8px",
                  marginBottom: -1,
                  boxShadow: on ? `inset 0 -2px 0 ${t.accent}` : "none",
                  borderRadius: 0,
                }
              : style === "bubble"
                ? {
                    ...base,
                    background: on ? t.accent : t.raised,
                    color: on ? "#141414" : t.ink2,
                    padding: "5px 10px",
                    borderRadius: 999,
                    border: `1px solid ${on ? "transparent" : t.line}`,
                  }
                : {
                    ...base,
                    background: on ? t.bg : "transparent",
                    color: on ? t.ink : t.muted,
                    padding: "4px 10px",
                    borderRadius: 999,
                    boxShadow: on ? `0 0 0 1px ${t.accent}66, ${t.accentGlow}` : "none",
                  };
          return (
            <button key={f.id} type="button" role="tab" aria-selected={on} aria-label={`${f.label} ${COUNTS[f.id]}`} onClick={() => setFilter(f.id)} style={look}>
              {f.label}
              <span
                style={{
                  fontFamily: MONO,
                  fontSize: 9,
                  padding: "1px 5px",
                  borderRadius: 999,
                  background: on && style !== "bubble" ? t.accentSoft : "transparent",
                  color: on ? (style === "bubble" ? "#141414" : t.accent) : t.muted,
                }}
              >
                {COUNTS[f.id]}
              </span>
            </button>
          );
        })}
      </div>

      <div style={{ position: "relative", marginTop: 6 }}>
        {list.map((row) => {
          const on = active === row.n;
          return (
            <button
              key={row.n}
              type="button"
              aria-label={`${row.title} ${row.n}`}
              aria-pressed={on}
              onClick={() => setActive(row.n)}
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "9px 4px",
                border: 0,
                borderBottom: `1px solid ${t.line}`,
                background: on ? t.accentSoft : "transparent",
                color: t.ink,
                font: "inherit",
                cursor: "pointer",
                textAlign: "left",
                borderRadius: 6,
              }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
                <circle cx="6" cy="6" r="2" />
                <circle cx="6" cy="18" r="2" />
                <path d="M8 7c4 1 5 4 6 7" />
                <path d="M14 6h6M14 18h6" />
              </svg>
              <span style={{ flex: 1, fontSize: 12.5 }}>{row.title}</span>
              <span style={{ fontFamily: MONO, fontSize: 11, color: t.muted }}>#{row.n}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
