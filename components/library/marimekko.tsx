"use client";

// Marimekko — single file, no dependencies besides React 18+.
// Copy this file into your app as components/marimekko.tsx and render <Marimekko />.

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

const VENDORS = ["Oversight", "Northwind", "Globex", "Other"] as const;
type Vendor = (typeof VENDORS)[number];

const COLS: { name: string; total: number; shares: number[] }[] = [
  { name: "Enterprise", total: 420, shares: [0.22, 0.34, 0.28, 0.16] },
  { name: "Mid market", total: 260, shares: [0.38, 0.22, 0.18, 0.22] },
  { name: "SMB", total: 190, shares: [0.46, 0.14, 0.12, 0.28] },
  { name: "Startups", total: 80, shares: [0.5925, 0.18, 0.1275, 0.1] },
];

const MARKET = COLS.reduce((s, c) => s + c.total, 0);

function vendorDollars(i: number) {
  return COLS.reduce((s, c) => s + c.total * (c.shares[i] ?? 0), 0);
}

const LIGHT = [64, 50, 40, 30];

export default function Marimekko({
  theme = "dark",
  accent = { h: 148, s: 0.74, v: 0.86 },
}: {
  theme?: "light" | "dark";
  accent?: Accent;
}) {
  const t = kit(theme, accent);
  const A = (l: number, s = accent.s * 100) => `hsl(${accent.h} ${s}% ${l}%)`;
  const [focus, setFocus] = useState<Vendor | null>("Oversight");
  const [hover, setHover] = useState<{ col: string; vendor: Vendor; share: number; dollars: number } | null>(null);

  const focusIndex = Math.max(0, VENDORS.indexOf(focus ?? "Oversight"));
  const focusDollars = vendorDollars(focus ? VENDORS.indexOf(focus) : 0);
  const focusPct = Math.round((focusDollars / (MARKET || 1)) * 100);
  const heroDollars = Math.max(...COLS.map((c) => c.total * (c.shares[0] ?? 0)));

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
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill={t.accent} aria-hidden>
          <rect x="3" y="3" width="8" height="8" rx="1" />
          <rect x="13" y="3" width="8" height="5" rx="1" opacity="0.7" />
          <rect x="13" y="10" width="8" height="11" rx="1" opacity="0.45" />
          <rect x="3" y="13" width="8" height="8" rx="1" opacity="0.8" />
        </svg>
        <span style={{ fontSize: 12.5, fontWeight: 590, letterSpacing: "-0.01em" }}>Market share by segment</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 9, letterSpacing: "0.08em", color: t.muted }}>${MARKET}M TOTAL</span>
      </div>

      <div style={{ marginTop: 10, display: "flex", alignItems: "baseline", gap: 6 }}>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em" }}>{focusPct}%</span>
        <span style={{ fontSize: 12, color: t.ink2 }}>
          {focus ?? "Oversight"} · ${Math.round(focusDollars)}M of the market
        </span>
      </div>

      <div style={{ display: "flex", gap: 3, height: 150, marginTop: 12 }} onMouseLeave={() => setHover(null)}>
        {COLS.map((col) => (
          <div key={col.name} style={{ width: `${(col.total / MARKET) * 100}%`, display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
            {VENDORS.map((vendor, i) => {
              const share = col.shares[i] ?? 0;
              const dollars = col.total * share;
              const dim = focus !== null && focus !== vendor;
              const hero = vendor === "Oversight" && Math.abs(dollars - heroDollars) < 0.5;
              return (
                <div
                  key={vendor}
                  onMouseEnter={() => setHover({ col: col.name, vendor, share, dollars })}
                  style={{
                    flex: share,
                    background: A(t.dark ? (LIGHT[i] ?? 40) : 92 - i * 10),
                    borderRadius: 3,
                    opacity: dim ? 0.22 : 1,
                    boxShadow: hero && !dim ? t.accentGlow : "none",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: t.dark ? "#062116" : "#083322",
                    fontSize: 11,
                    fontWeight: 650,
                    minHeight: 0,
                    overflow: "hidden",
                  }}
                >
                  {share >= 0.16 && col.total >= 150 ? `${Math.round(share * 100)}%` : ""}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 3, marginTop: 6 }}>
        {COLS.map((col) => (
          <div key={col.name} style={{ width: `${(col.total / MARKET) * 100}%`, minWidth: 0 }}>
            <div style={{ fontSize: 10, color: t.ink2, whiteSpace: "nowrap", overflow: "hidden" }}>{col.name}</div>
            <div style={{ fontFamily: MONO, fontSize: 9, color: t.muted }}>${col.total}M</div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 8, minHeight: 16, fontSize: 11, color: t.ink2 }}>
        {hover
          ? `${hover.vendor} · ${hover.col} · ${Math.round(hover.share * 100)}% · $${Math.round(hover.dollars)}M`
          : "Hover a block for its share"}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
        {VENDORS.map((vendor, i) => {
          const dollars = vendorDollars(i);
          const pct = Math.round((dollars / MARKET) * 100);
          const on = focus === vendor;
          return (
            <button
              key={vendor}
              onClick={() => setFocus((cur) => (cur === vendor ? null : vendor))}
              aria-pressed={on}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 5,
                border: `1px solid ${on ? t.accent : t.line}`,
                background: t.sunken,
                color: t.ink,
                borderRadius: 20,
                padding: "4px 8px",
                font: "inherit",
                fontSize: 10.5,
                cursor: "pointer",
              }}
            >
              <span style={{ width: 7, height: 7, borderRadius: 2, background: A(t.dark ? (LIGHT[i] ?? 40) : 46) }} />
              {vendor}
              <span style={{ fontFamily: MONO, color: t.muted, fontSize: 10 }}>{pct}%</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
