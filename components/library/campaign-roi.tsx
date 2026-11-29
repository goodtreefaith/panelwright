"use client";

// Campaign ROI — single file, no dependencies besides React 18+.
// Copy this file into your app as components/campaign-roi.tsx and render <CampaignROI />.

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

type Campaign = { name: string; channel: string; spend: number; revenue: number };

const CAMPAIGNS: Campaign[] = [
  { name: "Brand search", channel: "Google Ads", spend: 4200, revenue: 31800 },
  { name: "Retargeting 30d", channel: "Meta", spend: 3100, revenue: 17400 },
  { name: "Webinar: Q4 planning", channel: "Email", spend: 900, revenue: 6200 },
  { name: "Competitor conquest", channel: "Google Ads", spend: 5600, revenue: 9800 },
  { name: "LinkedIn ABM", channel: "LinkedIn", spend: 7400, revenue: 8900 },
  { name: "Podcast sponsorship", channel: "Audio", spend: 3800, revenue: 2700 },
];

type SortKey = "roas" | "spend";

export default function CampaignROI({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [sort, setSort] = useState<SortKey>("roas");
  const [hover, setHover] = useState<string | null>(null);

  const rows = CAMPAIGNS.map((c) => ({ ...c, roas: c.revenue / (c.spend || 1) })).sort((a, b) => (sort === "roas" ? b.roas - a.roas : b.spend - a.spend));
  const spend = CAMPAIGNS.reduce((a, c) => a + c.spend, 0);
  const revenue = CAMPAIGNS.reduce((a, c) => a + c.revenue, 0);
  const blended = revenue / (spend || 1);
  const maxRoas = Math.max(...rows.map((r) => r.roas), 1);

  const color = (r: number) => (r >= 3 ? t.ok : r >= 1.5 ? t.warn : t.bad);
  const k = (n: number) => `$${(n / 1000).toFixed(1)}k`;

  return (
    <div
      style={{
        width: 364,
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
            Blended ROAS · Nov
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 4 }}>
            <span style={{ fontSize: 27, fontWeight: 600, letterSpacing: "-0.03em", color: color(blended), fontVariantNumeric: "tabular-nums" }}>
              {blended.toFixed(2)}×
            </span>
            <span style={{ fontSize: 11.5, color: t.muted, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
              {k(spend)} → {k(revenue)}
            </span>
          </div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 2, background: t.panel, padding: 2, borderRadius: 7 }}>
          {(["roas", "spend"] as const).map((s) => (
            <button
              key={s}
              aria-label={`Sort by ${s}`}
              onClick={() => setSort(s)}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 7px",
                fontSize: 10,
                fontFamily: MONO,
                cursor: "pointer",
                background: sort === s ? t.bg : "transparent",
                color: sort === s ? t.ink : t.muted,
                boxShadow: sort === s ? "0 1px 2px rgba(0,0,0,.08)" : "none",
              }}
            >
              {s === "roas" ? "ROAS" : "Spend"}
            </button>
          ))}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          marginTop: 14,
          paddingBottom: 6,
          borderBottom: `1px solid ${t.line}`,
          fontSize: 9.5,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          fontFamily: MONO,
          color: t.muted,
        }}
      >
        <span style={{ flex: 1 }}>Campaign</span>
        <span style={{ width: 50, textAlign: "right" }}>Spend</span>
        <span style={{ width: 56, textAlign: "right" }}>Revenue</span>
        <span style={{ width: 46, textAlign: "right" }}>ROAS</span>
      </div>

      {rows.map((r) => {
        const c = color(r.roas);
        const active = hover === r.name;
        return (
          <div
            key={r.name}
            onMouseEnter={() => setHover(r.name)}
            onMouseLeave={() => setHover(null)}
            style={{
              padding: "8px 6px 7px",
              margin: "0 -6px",
              borderBottom: `1px solid ${t.line}`,
              background: active ? t.panel : "transparent",
              transition: "background .12s ease",
            }}
          >
            <div style={{ display: "flex", alignItems: "baseline" }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 11.5, color: t.ink, fontWeight: 550, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.name}</div>
                <div style={{ fontSize: 9.5, color: t.muted, fontFamily: MONO, marginTop: 1 }}>{r.channel}</div>
              </div>
              <span style={{ width: 50, textAlign: "right", fontFamily: MONO, fontSize: 10.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>{k(r.spend)}</span>
              <span style={{ width: 56, textAlign: "right", fontFamily: MONO, fontSize: 10.5, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>{k(r.revenue)}</span>
              <span style={{ width: 46, textAlign: "right", fontFamily: MONO, fontSize: 11.5, fontWeight: 600, color: c, fontVariantNumeric: "tabular-nums" }}>
                {r.roas.toFixed(1)}×
              </span>
            </div>
            <div style={{ position: "relative", height: 4, borderRadius: 999, background: t.line, marginTop: 6 }}>
              <div style={{ width: `${(r.roas / maxRoas) * 100}%`, height: "100%", borderRadius: 999, background: c, opacity: active ? 1 : 0.75, transition: "opacity .12s ease" }} />
              <div style={{ position: "absolute", top: -2, bottom: -2, left: `${(1 / maxRoas) * 100}%`, width: 1, background: t.ink2, opacity: 0.55 }} />
            </div>
          </div>
        );
      })}

      <div style={{ display: "flex", gap: 12, marginTop: 11, fontSize: 10.5, color: t.muted }}>
        <span style={{ fontFamily: MONO }}>| = break-even (1.0×)</span>
        <span style={{ marginLeft: "auto" }}>
          <b style={{ color: t.bad, fontWeight: 600 }}>{rows.filter((r) => r.roas < 1.5).length}</b> under 1.5×
        </span>
      </div>
    </div>
  );
}
