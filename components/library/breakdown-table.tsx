"use client";

// Breakdown Table — single file, no dependencies besides React 18+.
// Copy this file into your app as components/breakdown-table.tsx and render <BreakdownTable />.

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

type Place = {
  id: string;
  code?: string;
  name: string;
  sessions: number;
  conv: number;
  revenue: number;
  trend: number[];
  down?: boolean;
  children?: Place[];
};

const PLACES: Place[] = [
  {
    id: "us",
    code: "US",
    name: "United States",
    sessions: 48200,
    conv: 3.4,
    revenue: 62400,
    trend: [3, 4, 3, 5, 4, 6, 7],
    children: [
      { id: "ny", name: "New York", sessions: 12100, conv: 3.9, revenue: 18300, trend: [2, 3, 3, 4, 5, 4, 6] },
      { id: "sf", name: "San Francisco", sessions: 9800, conv: 4.6, revenue: 17100, trend: [3, 3, 4, 4, 5, 6, 6] },
      { id: "atx", name: "Austin", sessions: 6400, conv: 2.8, revenue: 6200, trend: [4, 3, 4, 3, 3, 4, 4] },
    ],
  },
  {
    id: "de",
    code: "DE",
    name: "Germany",
    sessions: 21400,
    conv: 2.9,
    revenue: 21800,
    trend: [2, 3, 2, 4, 3, 4, 5],
    children: [
      { id: "ber", name: "Berlin", sessions: 9800, conv: 3.1, revenue: 10400, trend: [2, 3, 3, 4, 4, 5, 5] },
      { id: "muc", name: "Munich", sessions: 6200, conv: 2.6, revenue: 6900, trend: [3, 3, 2, 3, 4, 3, 4] },
    ],
  },
  {
    id: "gb",
    code: "GB",
    name: "United Kingdom",
    sessions: 18700,
    conv: 3.1,
    revenue: 20600,
    trend: [6, 5, 6, 4, 5, 3, 2],
    down: true,
    children: [
      { id: "lon", name: "London", sessions: 12100, conv: 3.4, revenue: 14200, trend: [5, 5, 4, 4, 3, 3, 2], down: true },
      { id: "man", name: "Manchester", sessions: 3400, conv: 2.4, revenue: 2800, trend: [4, 4, 3, 3, 3, 2, 2], down: true },
    ],
  },
  {
    id: "jp",
    code: "JP",
    name: "Japan",
    sessions: 9600,
    conv: 2.2,
    revenue: 8100,
    trend: [2, 2, 3, 3, 4, 4, 5],
    children: [
      { id: "tyo", name: "Tokyo", sessions: 7100, conv: 2.4, revenue: 6400, trend: [2, 3, 3, 4, 4, 5, 5] },
      { id: "osa", name: "Osaka", sessions: 1800, conv: 1.6, revenue: 1100, trend: [2, 2, 2, 3, 3, 3, 4] },
    ],
  },
];

function compact(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
}

function Spark({ values, color }: { values: number[]; color: string }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const d = values
    .map((v, i) => {
      const x = (i / (values.length - 1 || 1)) * 32;
      const y = 12 - ((v - min) / (max - min || 1)) * 10;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg width="32" height="14" viewBox="0 0 32 14" aria-hidden>
      <path d={d} fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function BreakdownTable({
  theme = "dark",
  accent = { h: 150, s: 0.64, v: 0.85 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [open, setOpen] = useState<Record<string, boolean>>({ us: true });
  const [desc, setDesc] = useState(true);
  const sessions = PLACES.reduce((a, p) => a + p.sessions, 0);
  const revenue = PLACES.reduce((a, p) => a + p.revenue, 0);
  const maxRev = Math.max(...PLACES.flatMap((p) => [p.revenue, ...(p.children ?? []).map((c) => c.revenue)]));
  const anyOpen = PLACES.some((p) => open[p.id]);
  const ordered = [...PLACES].sort((a, b) => (desc ? b.revenue - a.revenue : a.revenue - b.revenue));

  const row = (place: Place, child: boolean) => {
    const expanded = !child && !!open[place.id];
    return (
      <div key={place.id}>
        <button
          type="button"
          onClick={() => {
            if (child || !place.children) return;
            setOpen((s) => ({ ...s, [place.id]: !s[place.id] }));
          }}
          style={{
            width: "100%",
            display: "grid",
            gridTemplateColumns: "1fr 42px 34px 78px 34px",
            gap: 4,
            alignItems: "center",
            padding: child ? "5px 4px 5px 16px" : "6px 4px",
            border: 0,
            borderRadius: 6,
            background: child ? (t.dark ? "rgba(255,255,255,0.025)" : "rgba(0,0,0,0.025)") : "transparent",
            color: t.ink,
            font: "inherit",
            cursor: child ? "default" : "pointer",
            textAlign: "left",
          }}
        >
          <span style={{ display: "flex", alignItems: "center", gap: 5, minWidth: 0 }}>
            {!child && (
              <svg width="8" height="8" viewBox="0 0 12 12" style={{ transform: expanded ? "rotate(90deg)" : "none", flexShrink: 0 }} aria-hidden>
                <path d="M4 2.5 8 6 4 9.5" fill="none" stroke={t.muted} strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            )}
            {place.code && (
              <span
                style={{
                  fontFamily: MONO,
                  fontSize: 8,
                  letterSpacing: "0.04em",
                  color: t.accent,
                  background: t.accentSoft,
                  borderRadius: 3,
                  padding: "1px 3px",
                  flexShrink: 0,
                }}
              >
                {place.code}
              </span>
            )}
            <span style={{ fontSize: 11.5, fontWeight: child ? 450 : 560, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {place.name}
            </span>
          </span>
          <span style={{ fontFamily: MONO, fontSize: 10, color: t.ink2, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
            {compact(place.sessions)}
          </span>
          <span style={{ fontFamily: MONO, fontSize: 10, color: t.ink2, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
            {place.conv.toFixed(1)}%
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 4, justifyContent: "flex-end" }}>
            <span style={{ width: 28, height: 4, borderRadius: 2, background: t.raised, overflow: "hidden" }}>
              <span style={{ display: "block", height: "100%", width: `${(place.revenue / maxRev) * 100}%`, background: t.accent, opacity: child ? 0.55 : 1, boxShadow: child ? "none" : t.accentGlow }} />
            </span>
            <span style={{ fontFamily: MONO, fontSize: 10, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
              ${(place.revenue / 1000).toFixed(1)}k
            </span>
          </span>
          <span style={{ display: "flex", justifyContent: "flex-end" }}>
            <Spark values={place.trend} color={place.down ? t.bad : t.accent} />
          </span>
        </button>
        {expanded && place.children?.map((c) => row(c, true))}
      </div>
    );
  };

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 15,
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
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(120% 70% at 50% -20%, ${t.accent}12, transparent 55%), radial-gradient(90% 45% at 50% 120%, ${t.accent}22, transparent 62%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
            <rect x="14" y="14" width="7" height="7" rx="1" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Revenue by location</span>
          <button
            type="button"
            onClick={() => {
              if (anyOpen) setOpen({});
              else setOpen({ us: true, de: true, gb: true, jp: true });
            }}
            style={{
              marginLeft: "auto",
              border: `1px solid ${t.line}`,
              background: t.raised,
              color: t.ink2,
              borderRadius: 8,
              padding: "4px 8px",
              font: "inherit",
              fontSize: 10,
              cursor: "pointer",
            }}
          >
            {anyOpen ? "Collapse all" : "Expand all"}
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 12 }}>
          <span style={{ fontSize: 26, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
            ${(revenue / 1000).toFixed(1)}k
          </span>
          <span style={{ fontSize: 11.5, color: t.ink2 }}>from {compact(sessions)} sessions</span>
        </div>

        <div
          style={{
            marginTop: 10,
            display: "grid",
            gridTemplateColumns: "1fr 42px 34px 78px 34px",
            gap: 4,
            padding: "0 4px 6px",
            borderBottom: `1px solid ${t.line}`,
            fontFamily: MONO,
            fontSize: 8,
            letterSpacing: "0.08em",
            color: t.muted,
          }}
        >
          <span>LOCATION</span>
          <span style={{ textAlign: "right" }}>SESSIONS</span>
          <span style={{ textAlign: "right" }}>CONV</span>
          <button
            type="button"
            onClick={() => setDesc((v) => !v)}
            style={{
              border: 0,
              background: "transparent",
              color: t.ink,
              font: "inherit",
              fontSize: 8,
              letterSpacing: "0.08em",
              textAlign: "right",
              cursor: "pointer",
              padding: 0,
            }}
          >
            REVENUE {desc ? "↓" : "↑"}
          </button>
          <span style={{ textAlign: "right" }}>TREND</span>
        </div>

        <div style={{ marginTop: 4 }}>{ordered.map((p) => row(p, false))}</div>
      </div>
    </div>
  );
}
