"use client";

// Country Leaders — single file, no dependencies besides React 18+.
// Copy this file into your app as components/country-leaders.tsx and render <CountryLeaders />.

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

const MONO = 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';

// Flag-ish chips: three stripes (direction + colours) rather than real flags.
type Country = { code: string; name: string; revenue: number; stripes: [string, string, string]; vertical?: boolean; growth: number };

const COUNTRIES: Country[] = [
  { code: "US", name: "United States", revenue: 84200, stripes: ["#b22234", "#ffffff", "#3c3b6e"], growth: 6.2 },
  { code: "DE", name: "Germany", revenue: 31650, stripes: ["#1c1c1c", "#dd0000", "#ffce00"], growth: 3.1 },
  { code: "JP", name: "Japan", revenue: 27480, stripes: ["#ffffff", "#bc002d", "#ffffff"], growth: 9.4 },
  { code: "GB", name: "United Kingdom", revenue: 24910, stripes: ["#012169", "#ffffff", "#c8102e"], growth: -1.8 },
  { code: "FR", name: "France", revenue: 19320, stripes: ["#0055a4", "#ffffff", "#ef4135"], vertical: true, growth: 2.4 },
  { code: "PH", name: "Philippines", revenue: 14870, stripes: ["#0038a8", "#ffffff", "#ce1126"], growth: 14.7 },
  { code: "BR", name: "Brazil", revenue: 11240, stripes: ["#009c3b", "#ffdf00", "#009c3b"], growth: 7.9 },
];

export default function CountryLeaders({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<string | null>(null);
  const [metric, setMetric] = useState<"revenue" | "growth">("revenue");

  const total = COUNTRIES.reduce((a, c) => a + c.revenue, 0);
  const max = Math.max(...COUNTRIES.map((c) => c.revenue), 1);
  const rows = [...COUNTRIES].sort((a, b) => (metric === "revenue" ? b.revenue - a.revenue : b.growth - a.growth));
  const topShare = (COUNTRIES[0].revenue / (total || 1)) * 100;

  return (
    <div
      style={{
        width: 348,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>
            Revenue by country
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 7, marginTop: 4 }}>
            <span style={{ fontSize: 27, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
              ${(total / 1000).toFixed(1)}k
            </span>
            <span style={{ fontSize: 11.5, color: t.muted }}>{topShare.toFixed(0)}% from #1</span>
          </div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 2, background: t.panel, padding: 2, borderRadius: 7 }}>
          {(["revenue", "growth"] as const).map((k) => (
            <button
              key={k}
              aria-label={`Rank by ${k}`}
              onClick={() => setMetric(k)}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 7px",
                fontSize: 10,
                fontFamily: MONO,
                cursor: "pointer",
                background: metric === k ? t.bg : "transparent",
                color: metric === k ? t.ink : t.muted,
                boxShadow: metric === k ? "0 1px 2px rgba(0,0,0,.08)" : "none",
              }}
            >
              {k === "revenue" ? "$" : "YoY"}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gap: 2, marginTop: 14 }}>
        {rows.map((c, i) => {
          const share = (c.revenue / (total || 1)) * 100;
          const active = hover === c.code;
          return (
            <div
              key={c.code}
              onMouseEnter={() => setHover(c.code)}
              onMouseLeave={() => setHover(null)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "6px 6px",
                margin: "0 -6px",
                borderRadius: 7,
                background: active ? t.panel : "transparent",
                transition: "background .12s ease",
              }}
            >
              <span style={{ width: 12, fontFamily: MONO, fontSize: 9.5, color: t.muted, textAlign: "right" }}>{i + 1}</span>
              <span
                aria-hidden
                style={{
                  width: 20,
                  height: 14,
                  borderRadius: 3,
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: c.vertical ? "row" : "column",
                  boxShadow: `inset 0 0 0 1px ${t.line}`,
                  flexShrink: 0,
                }}
              >
                {c.stripes.map((s, k) => (
                  <span key={k} style={{ flex: 1, background: s }} />
                ))}
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "baseline", fontSize: 11.5 }}>
                  <span style={{ color: active ? t.ink : t.ink2, fontWeight: active ? 600 : 450 }}>{c.name}</span>
                  <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10.5, color: t.ink, fontVariantNumeric: "tabular-nums" }}>
                    ${(c.revenue / 1000).toFixed(1)}k
                  </span>
                </div>
                <div style={{ height: 3, borderRadius: 999, background: t.line, marginTop: 5, overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${(c.revenue / max) * 100}%`,
                      height: "100%",
                      borderRadius: 999,
                      background: t.accent,
                      opacity: active ? 1 : 0.6,
                      transition: "opacity .12s ease",
                    }}
                  />
                </div>
              </div>
              <span style={{ width: 40, textAlign: "right", fontFamily: MONO, fontSize: 10.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
                {share.toFixed(1)}%
              </span>
              <span
                style={{
                  width: 44,
                  textAlign: "right",
                  fontFamily: MONO,
                  fontSize: 10,
                  color: c.growth >= 0 ? t.ok : t.bad,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {c.growth >= 0 ? "+" : "−"}
                {Math.abs(c.growth).toFixed(1)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
