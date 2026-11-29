"use client";

// Campaign ROI — single file, no dependencies besides React 18+.
// Copy this file into your app as components/campaign-roi.tsx and render <CampaignRoi />.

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

const CAMPAIGNS = [
  { id: "news", name: "Newsletter send", channel: "Email", spend: 600, rev: 3900 },
  { id: "brand", name: "Brand search", channel: "Search", spend: 2400, rev: 14600 },
  { id: "ret", name: "Retargeting", channel: "Display", spend: 1800, rev: 6100 },
  { id: "video", name: "Launch video", channel: "Social", spend: 5200, rev: 7300 },
  { id: "pod", name: "Podcast spots", channel: "Audio", spend: 3100, rev: 2400 },
];

function usd(n: number) {
  if (n >= 1000) {
    const k = n / 1000;
    return `$${k.toFixed(1)}k`;
  }
  return `$${n.toLocaleString()}`;
}

export default function CampaignRoi({
  theme = "dark",
  accent = { h: 151, s: 0.76, v: 0.86 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const [live, setLive] = useState<Record<string, boolean>>({
    news: true,
    brand: true,
    ret: true,
    video: true,
    pod: true,
  });
  const [desc, setDesc] = useState(true);

  const rows = CAMPAIGNS.map((c) => ({ ...c, on: live[c.id], roas: c.rev / (c.spend || 1) })).sort((a, b) =>
    desc ? b.roas - a.roas : a.roas - b.roas,
  );
  const onRows = rows.filter((r) => r.on);
  const spend = onRows.reduce((a, r) => a + r.spend, 0);
  const rev = onRows.reduce((a, r) => a + r.rev, 0);
  const blended = rev / (spend || 1);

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
            background: `radial-gradient(120% 70% at 50% -20%, ${t.accent}12, transparent 55%), radial-gradient(90% 48% at 50% 125%, ${t.accent}28, transparent 60%)`,
            pointerEvents: "none",
          }}
        />
      )}

      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
            <path d="M8 5.5v13l11-6.5L8 5.5z" />
          </svg>
          <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Campaigns</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.1em", color: t.muted }}>
            {onRows.length} OF {CAMPAIGNS.length} LIVE
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 12 }}>
          <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
            {spend ? blended.toFixed(2) : "0.00"}×
          </span>
          <span style={{ fontSize: 12.5, color: t.ink2 }}>blended ROAS</span>
        </div>
        <div style={{ marginTop: 3, fontSize: 11.5, color: t.muted }}>
          {usd(spend)} spent, {usd(rev)} back
        </div>

        <div
          style={{
            marginTop: 12,
            display: "grid",
            gridTemplateColumns: "1fr 46px 46px 62px",
            gap: 4,
            padding: "0 2px 6px",
            fontFamily: MONO,
            fontSize: 8,
            letterSpacing: "0.08em",
            color: t.muted,
          }}
        >
          <span>CAMPAIGN</span>
          <span style={{ textAlign: "right" }}>SPEND</span>
          <span style={{ textAlign: "right" }}>REV</span>
          <button
            type="button"
            onClick={() => setDesc((v) => !v)}
            style={{ border: 0, background: "transparent", color: t.ink, font: "inherit", fontSize: 8, letterSpacing: "0.08em", textAlign: "right", cursor: "pointer", padding: 0 }}
          >
            ROAS {desc ? "↓" : "↑"}
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {rows.map((row) => {
            const ticks = row.roas >= 5 ? 4 : row.roas >= 3 ? 3 : 2;
            const weak = row.roas < 1;
            return (
              <div
                key={row.id}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 46px 46px 62px",
                  gap: 4,
                  alignItems: "center",
                  padding: "6px 2px",
                  opacity: row.on ? 1 : 0.38,
                }}
              >
                <span style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                  <button
                    type="button"
                    aria-pressed={row.on}
                    aria-label={`${row.on ? "Pause" : "Enable"} ${row.name}`}
                    onClick={() => setLive((s) => ({ ...s, [row.id]: !s[row.id] }))}
                    style={{
                      width: 28,
                      height: 16,
                      borderRadius: 999,
                      border: 0,
                      padding: 2,
                      background: row.on ? t.accent : t.dark ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.12)",
                      display: "flex",
                      justifyContent: row.on ? "flex-end" : "flex-start",
                      cursor: "pointer",
                      flexShrink: 0,
                      boxShadow: row.on ? t.accentGlow : "none",
                    }}
                  >
                    <span style={{ width: 12, height: 12, borderRadius: 999, background: "#fff", display: "block" }} />
                  </button>
                  <span style={{ minWidth: 0 }}>
                    <span style={{ display: "block", fontSize: 12, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {row.name}
                    </span>
                    <span style={{ display: "block", fontSize: 10, color: t.muted, marginTop: 1 }}>{row.channel}</span>
                  </span>
                </span>
                <span style={{ fontFamily: MONO, fontSize: 10.5, color: t.ink2, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                  {usd(row.spend)}
                </span>
                <span style={{ fontFamily: MONO, fontSize: 10.5, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                  {usd(row.rev)}
                </span>
                <span style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 5 }}>
                  <span style={{ display: "flex", gap: 2, alignItems: "flex-end", height: 12 }}>
                    {[0, 1, 2, 3].map((i) => (
                      <span
                        key={i}
                        style={{
                          width: 3,
                          height: 6 + i * 1.5,
                          borderRadius: 1,
                          background: i < ticks ? (weak ? t.bad : t.accent) : t.lineStrong,
                          opacity: i < ticks ? 1 : 0.7,
                        }}
                      />
                    ))}
                  </span>
                  <span style={{ fontFamily: MONO, fontSize: 11, fontWeight: 650, color: weak ? t.bad : t.ink, fontVariantNumeric: "tabular-nums" }}>
                    {row.roas.toFixed(1)}×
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
