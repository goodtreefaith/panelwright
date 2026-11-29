"use client";

// State Tile Map — single file, no dependencies besides React 18+.
// Copy this file into your app as components/state-tile-map.tsx and render <StateTileMap />.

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

type Region = "West" | "Midwest" | "South" | "Northeast";
type Metric = "Revenue" | "Customers" | "Growth";
type StateRow = { code: string; name: string; c: number; r: number; region: Region; rev: number; growth: number };

const STATES: StateRow[] = [
  { code: "AK", name: "Alaska", c: 0, r: 0, region: "West", rev: 14, growth: 6 },
  { code: "ME", name: "Maine", c: 10, r: 0, region: "Northeast", rev: 20, growth: 1 },
  { code: "VT", name: "Vermont", c: 9, r: 1, region: "Northeast", rev: 13, growth: 2 },
  { code: "NH", name: "New Hampshire", c: 10, r: 1, region: "Northeast", rev: 21, growth: 2 },
  { code: "WA", name: "Washington", c: 0, r: 2, region: "West", rev: 114, growth: 18 },
  { code: "ID", name: "Idaho", c: 1, r: 2, region: "West", rev: 23, growth: 7 },
  { code: "MT", name: "Montana", c: 2, r: 2, region: "West", rev: 17, growth: 4 },
  { code: "ND", name: "North Dakota", c: 3, r: 2, region: "Midwest", rev: 15, growth: 1 },
  { code: "MN", name: "Minnesota", c: 4, r: 2, region: "Midwest", rev: 51, growth: 5 },
  { code: "IL", name: "Illinois", c: 5, r: 2, region: "Midwest", rev: 102, growth: 2 },
  { code: "WI", name: "Wisconsin", c: 6, r: 2, region: "Midwest", rev: 53, growth: 0 },
  { code: "MI", name: "Michigan", c: 7, r: 2, region: "Midwest", rev: 77, growth: 1 },
  { code: "NY", name: "New York", c: 8, r: 2, region: "Northeast", rev: 134, growth: 4 },
  { code: "MA", name: "Massachusetts", c: 9, r: 2, region: "Northeast", rev: 69, growth: 6 },
  { code: "OR", name: "Oregon", c: 0, r: 3, region: "West", rev: 47, growth: 9 },
  { code: "NV", name: "Nevada", c: 1, r: 3, region: "West", rev: 33, growth: 11 },
  { code: "WY", name: "Wyoming", c: 2, r: 3, region: "West", rev: 21, growth: 3 },
  { code: "SD", name: "South Dakota", c: 3, r: 3, region: "Midwest", rev: 16, growth: -3 },
  { code: "IA", name: "Iowa", c: 4, r: 3, region: "Midwest", rev: 32, growth: -2 },
  { code: "IN", name: "Indiana", c: 5, r: 3, region: "Midwest", rev: 59, growth: -1 },
  { code: "OH", name: "Ohio", c: 6, r: 3, region: "Midwest", rev: 85, growth: -2 },
  { code: "PA", name: "Pennsylvania", c: 7, r: 3, region: "Northeast", rev: 95, growth: 3 },
  { code: "NJ", name: "New Jersey", c: 8, r: 3, region: "Northeast", rev: 75, growth: 5 },
  { code: "CT", name: "Connecticut", c: 9, r: 3, region: "Northeast", rev: 37, growth: 3 },
  { code: "RI", name: "Rhode Island", c: 10, r: 3, region: "Northeast", rev: 19, growth: 0 },
  { code: "CA", name: "California", c: 0, r: 4, region: "West", rev: 298, growth: 6 },
  { code: "UT", name: "Utah", c: 1, r: 4, region: "West", rev: 35, growth: 8 },
  { code: "CO", name: "Colorado", c: 2, r: 4, region: "West", rev: 63, growth: 14 },
  { code: "NE", name: "Nebraska", c: 3, r: 4, region: "Midwest", rev: 27, growth: 2 },
  { code: "MO", name: "Missouri", c: 4, r: 4, region: "Midwest", rev: 55, growth: 4 },
  { code: "KY", name: "Kentucky", c: 5, r: 4, region: "South", rev: 43, growth: 1 },
  { code: "WV", name: "West Virginia", c: 6, r: 4, region: "South", rev: 25, growth: -1 },
  { code: "VA", name: "Virginia", c: 7, r: 4, region: "South", rev: 71, growth: 4 },
  { code: "MD", name: "Maryland", c: 8, r: 4, region: "South", rev: 57, growth: 2 },
  { code: "DE", name: "Delaware", c: 9, r: 4, region: "South", rev: 18, growth: -2 },
  { code: "AZ", name: "Arizona", c: 1, r: 5, region: "West", rev: 67, growth: 12 },
  { code: "NM", name: "New Mexico", c: 2, r: 5, region: "West", rev: 26, growth: 3 },
  { code: "KS", name: "Kansas", c: 3, r: 5, region: "Midwest", rev: 31, growth: 1 },
  { code: "AR", name: "Arkansas", c: 4, r: 5, region: "South", rev: 30, growth: 0 },
  { code: "TN", name: "Tennessee", c: 5, r: 5, region: "South", rev: 61, growth: 3 },
  { code: "NC", name: "North Carolina", c: 6, r: 5, region: "South", rev: 81, growth: 7 },
  { code: "SC", name: "South Carolina", c: 7, r: 5, region: "South", rev: 49, growth: 6 },
  { code: "DC", name: "District of Columbia", c: 8, r: 5, region: "South", rev: 27, growth: 8 },
  { code: "OK", name: "Oklahoma", c: 3, r: 6, region: "South", rev: 39, growth: 4 },
  { code: "LA", name: "Louisiana", c: 4, r: 6, region: "South", rev: 41, growth: 2 },
  { code: "MS", name: "Mississippi", c: 5, r: 6, region: "South", rev: 29, growth: -4 },
  { code: "AL", name: "Alabama", c: 6, r: 6, region: "South", rev: 45, growth: -3 },
  { code: "GA", name: "Georgia", c: 7, r: 6, region: "South", rev: 89, growth: 8 },
  { code: "HI", name: "Hawaii", c: 0, r: 7, region: "West", rev: 22, growth: 5 },
  { code: "TX", name: "Texas", c: 3, r: 7, region: "South", rev: 158, growth: 11 },
  { code: "FL", name: "Florida", c: 8, r: 7, region: "South", rev: 101, growth: 9 },
];

const REGIONS = ["All", "West", "Midwest", "South", "Northeast"] as const;
type Filter = (typeof REGIONS)[number];

function customersOf(state: StateRow) {
  return Math.round(state.rev * (4 + (state.code.charCodeAt(0) % 5)));
}

function valueOf(state: StateRow, metric: Metric) {
  if (metric === "Revenue") return state.rev;
  if (metric === "Customers") return customersOf(state);
  return state.growth;
}

function fmtValue(n: number, metric: Metric) {
  if (metric === "Revenue") return n >= 1000 ? `$${(n / 1000).toFixed(2)}M` : `$${Math.round(n)}k`;
  if (metric === "Customers") return n.toLocaleString();
  return `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n)}%`;
}

export default function StateTileMap({
  theme = "dark",
  accent = { h: 192, s: 0.77, v: 0.93 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [metric, setMetric] = useState<Metric>("Revenue");
  const [region, setRegion] = useState<Filter>("All");
  const [pin, setPin] = useState("CA");

  const pool = STATES.filter((s) => region === "All" || s.region === region);
  const ranked = pool.slice().sort((a, b) => valueOf(b, metric) - valueOf(a, metric));
  const pinned = STATES.find((s) => s.code === pin) ?? STATES[0];
  const pinRank = ranked.findIndex((s) => s.code === pinned.code);
  const max = Math.max(...pool.map((s) => valueOf(s, metric)), 1);
  const min = Math.min(...pool.map((s) => valueOf(s, metric)), 0);

  const headline =
    metric === "Revenue"
      ? fmtValue(pool.reduce((a, s) => a + s.rev, 0), "Revenue")
      : metric === "Customers"
        ? pool.reduce((a, s) => a + customersOf(s), 0).toLocaleString()
        : (() => {
            const weight = pool.reduce((a, s) => a + s.rev, 0) || 1;
            const g = pool.reduce((a, s) => a + s.rev * s.growth, 0) / weight;
            return `${g >= 0 ? "+" : "−"}${Math.abs(g).toFixed(1)}%`;
          })();

  return (
    <div
      style={{
        width: 360,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 20,
        padding: 14,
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

      <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={t.accent} strokeWidth="2" aria-hidden>
          <path d="M4 7l6-3 5 2 5-2v13l-5 2-5-2-6 3V7z" />
          <path d="M10 4v13M15 6v13" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Sales by state</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 1, padding: 2, borderRadius: 7, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
          {(["Revenue", "Customers", "Growth"] as const).map((m) => (
            <button key={m} type="button" aria-pressed={metric === m} onClick={() => setMetric(m)} style={{ border: 0, borderRadius: 5, padding: "3px 6px", font: "inherit", fontSize: 9, cursor: "pointer", background: metric === m ? t.raised : "transparent", color: metric === m ? t.ink : t.muted, boxShadow: metric === m ? `0 1px 0 ${t.lineStrong}` : "none" }}>
              {m}
            </button>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 6, marginTop: 8 }}>
        <span style={{ fontSize: 26, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{headline}</span>
        <span style={{ fontSize: 11, color: t.ink2 }}>{metric.toLowerCase()} · {region === "All" ? "all states" : region.toLowerCase()}</span>
      </div>

      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "156px 1fr", gap: 8, marginTop: 8 }}>
        <div>
          <div style={{ position: "relative", width: 11 * 14, height: 8 * 14 }}>
            {STATES.map((s) => {
              const inFilter = region === "All" || s.region === region;
              const v = valueOf(s, metric);
              const span = max - min || 1;
              const norm = metric === "Growth" ? (v - min) / span : v / (max || 1);
              const selected = s.code === pin;
              return (
                <button
                  key={s.code}
                  type="button"
                  onClick={() => setPin(s.code)}
                  aria-pressed={selected}
                  style={{
                    position: "absolute",
                    left: s.c * 14,
                    top: s.r * 14,
                    width: 12,
                    height: 12,
                    padding: 0,
                    border: 0,
                    borderRadius: 2,
                    cursor: "pointer",
                    background: t.accent,
                    opacity: inFilter ? 0.18 + norm * 0.82 : 0.08,
                    color: t.ink,
                    fontFamily: MONO,
                    fontSize: 6,
                    fontWeight: 700,
                    boxShadow: selected ? `0 0 0 1px ${t.ink}, ${t.accentGlow}` : "none",
                  }}
                >
                  {s.code}
                </button>
              );
            })}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6 }}>
            <span style={{ fontFamily: MONO, fontSize: 8, color: t.muted }}>LOW</span>
            <span style={{ flex: 1, height: 4, borderRadius: 2, background: `linear-gradient(90deg, ${t.accentSoft}, ${t.accent})` }} />
            <span style={{ fontFamily: MONO, fontSize: 8, color: t.muted }}>HIGH</span>
          </div>
        </div>

        <div>
          <div style={{ border: `1px solid ${t.line}`, borderRadius: 10, padding: "8px 8px", background: t.sunken }}>
            <div style={{ fontFamily: MONO, fontSize: 8, letterSpacing: "0.1em", color: t.muted }}>{pinned.region.toUpperCase()} · PINNED</div>
            <div style={{ marginTop: 3, fontSize: 13, fontWeight: 650 }}>{pinned.name}</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
              <span style={{ fontSize: 16, fontWeight: 650 }}>{fmtValue(valueOf(pinned, metric), metric)}</span>
              <span style={{ fontFamily: MONO, fontSize: 9, color: t.muted }}>#{pinRank >= 0 ? pinRank + 1 : "–"} of {pool.length}</span>
            </div>
          </div>
          <div style={{ marginTop: 8, fontFamily: MONO, fontSize: 8, letterSpacing: "0.1em", color: t.muted }}>TOP 5</div>
          {ranked.slice(0, 5).map((s, i) => {
            const v = valueOf(s, metric);
            const width = metric === "Growth" ? Math.max(8, ((v - min) / (max - min || 1)) * 100) : (v / (valueOf(ranked[0], metric) || 1)) * 100;
            return (
              <button key={s.code} type="button" onClick={() => setPin(s.code)} style={{ display: "grid", gridTemplateColumns: "12px 22px 1fr", gap: 4, alignItems: "center", width: "100%", border: 0, background: "transparent", color: t.ink, font: "inherit", padding: "3px 0", cursor: "pointer", textAlign: "left" }}>
                <span style={{ fontFamily: MONO, fontSize: 9, color: t.muted }}>{i + 1}</span>
                <span style={{ fontSize: 11, fontWeight: 650 }}>{s.code}</span>
                <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <span style={{ flex: 1, height: 4, borderRadius: 2, background: t.raised, overflow: "hidden" }}>
                    <span style={{ display: "block", width: `${Math.max(0, Math.min(100, width))}%`, height: "100%", background: t.accent, opacity: 1 - i * 0.15 }} />
                  </span>
                  <span style={{ fontFamily: MONO, fontSize: 9, color: t.ink2, minWidth: 42, textAlign: "right" }}>{fmtValue(v, metric)}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", gap: 1, padding: 2, marginTop: 10, borderRadius: 7, background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)", border: `1px solid ${t.line}` }}>
        {REGIONS.map((r) => (
          <button key={r} type="button" aria-pressed={region === r} onClick={() => setRegion(r)} style={{ flex: 1, border: 0, borderRadius: 5, padding: "4px 0", font: "inherit", fontSize: 9.5, cursor: "pointer", background: region === r ? t.raised : "transparent", color: region === r ? t.ink : t.muted, boxShadow: region === r ? `0 1px 0 ${t.lineStrong}` : "none" }}>
            {r}
          </button>
        ))}
      </div>
    </div>
  );
}
