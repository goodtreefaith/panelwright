"use client";

// Country Leaders — single file, no dependencies besides React 18+.
// Copy this file into your app as components/country-leaders.tsx and render <CountryLeaders />.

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

type Row = { code: string; name: string; value: number };

const VISITS: Row[] = [
  { code: "US", name: "United States", value: 48200 },
  { code: "IN", name: "India", value: 26080 },
  { code: "DE", name: "Germany", value: 19810 },
  { code: "GB", name: "United Kingdom", value: 17390 },
  { code: "BR", name: "Brazil", value: 12970 },
  { code: "JP", name: "Japan", value: 9800 },
  { code: "FR", name: "France", value: 8550 },
];

const REVENUE: Row[] = [
  { code: "US", name: "United States", value: 62400 },
  { code: "DE", name: "Germany", value: 21800 },
  { code: "GB", name: "United Kingdom", value: 20600 },
  { code: "IN", name: "India", value: 14200 },
  { code: "JP", name: "Japan", value: 8100 },
  { code: "BR", name: "Brazil", value: 6400 },
  { code: "FR", name: "France", value: 5200 },
];

const VISIT_LABEL: Record<string, string> = {
  US: "48.2k",
  IN: "26.1k",
  DE: "19.8k",
  GB: "17.4k",
  BR: "12.9k",
  JP: "9.8k",
  FR: "8.6k",
};

function pretty(n: number, money: boolean, code: string) {
  if (!money && VISIT_LABEL[code]) return VISIT_LABEL[code];
  return `${money ? "$" : ""}${(n / 1000).toFixed(1)}k`;
}

export default function CountryLeaders({
  theme = "dark",
  accent = { h: 193, s: 0.69, v: 0.91 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [mode, setMode] = useState<"visits" | "revenue">("visits");
  const rows = mode === "visits" ? VISITS : REVENUE;
  const total = rows.reduce((a, r) => a + r.value, 0) || 1;
  const top = [...rows].sort((a, b) => b.value - a.value);
  const shown = top.slice(0, 5);
  const leader = shown[0];
  const share = (leader.value / total) * 100;
  const max = leader.value || 1;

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
            background: `radial-gradient(120% 70% at 50% -20%, ${t.accent}14, transparent 55%), radial-gradient(80% 40% at 50% 120%, ${t.accent}18, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
            <path d="M12 21s-6-4.6-6-10a6 6 0 1 1 12 0c0 5.4-6 10-6 10z" />
            <circle cx="12" cy="11" r="2" fill={t.bg} />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Top countries</span>
          <div
            style={{
              marginLeft: "auto",
              display: "flex",
              gap: 1,
              padding: 2,
              borderRadius: 7,
              background: t.dark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.045)",
              border: `1px solid ${t.line}`,
            }}
          >
            {(["visits", "revenue"] as const).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={mode === key}
                onClick={() => setMode(key)}
                style={{
                  border: 0,
                  borderRadius: 5,
                  padding: "3px 8px",
                  font: "inherit",
                  fontSize: 9.5,
                  cursor: "pointer",
                  background: mode === key ? t.raised : "transparent",
                  color: mode === key ? t.ink : t.muted,
                  boxShadow: mode === key ? `0 1px 0 ${t.lineStrong}` : "none",
                  textTransform: "capitalize",
                }}
              >
                {key}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 12 }}>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
            {share.toFixed(1)}%
          </span>
          <span style={{ fontSize: 12, color: t.ink2 }}>from {leader.name}</span>
        </div>
        <div style={{ marginTop: 2, fontSize: 11.5, color: t.muted }}>
          of {mode} across {rows.length} countries
        </div>

        <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 11 }}>
          {shown.map((row, i) => {
            const pct = (row.value / total) * 100;
            const lead = i === 0;
            return (
              <div key={row.code} style={{ display: "grid", gridTemplateColumns: "14px 22px 1fr auto", gap: 8, alignItems: "center" }}>
                <span style={{ fontFamily: MONO, fontSize: 10, color: t.muted }}>{i + 1}</span>
                <span
                  style={{
                    width: 22,
                    height: 16,
                    borderRadius: 3,
                    display: "grid",
                    placeItems: "center",
                    background: lead ? t.accentSoft : t.raised,
                    color: lead ? t.accent : t.ink2,
                    fontFamily: MONO,
                    fontSize: 8,
                    fontWeight: 700,
                    border: `1px solid ${lead ? `${t.accent}55` : t.line}`,
                  }}
                >
                  {row.code}
                </span>
                <span style={{ minWidth: 0 }}>
                  <span style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 12 }}>
                    <span style={{ fontWeight: lead ? 640 : 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{row.name}</span>
                  </span>
                  <span style={{ display: "block", marginTop: 4, height: 4, borderRadius: 2, background: t.raised, position: "relative" }}>
                    <span
                      style={{
                        display: "block",
                        height: "100%",
                        width: `${(row.value / max) * 100}%`,
                        borderRadius: 2,
                        background: t.accent,
                        opacity: lead ? 1 : 0.4,
                        boxShadow: lead ? t.accentGlow : "none",
                      }}
                    />
                  </span>
                </span>
                <span style={{ textAlign: "right" }}>
                  <span style={{ display: "block", fontFamily: MONO, fontSize: 12, fontWeight: 650, fontVariantNumeric: "tabular-nums" }}>
                    {pretty(row.value, mode === "revenue", row.code)}
                  </span>
                  <span style={{ display: "block", fontFamily: MONO, fontSize: 9, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
                    {pct.toFixed(1)}%
                  </span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
