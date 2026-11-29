"use client";

// Marimekko — single file, no dependencies besides React 18+.
// Copy this file into your app as components/marimekko.tsx and render <Marimekko />.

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

type Market = { name: string; share: number; mix: number[] }; // mix sums to 100
const SEGMENTS: { label: string; color: string }[] = [
  { label: "Enterprise", color: "#4b5bd6" },
  { label: "Mid-market", color: "#1f8a5b" },
  { label: "SMB", color: "#b8791a" },
];
const MARKETS: Market[] = [
  { name: "NA", share: 38, mix: [52, 31, 17] },
  { name: "EMEA", share: 29, mix: [41, 38, 21] },
  { name: "APAC", share: 21, mix: [28, 36, 36] },
  { name: "LATAM", share: 12, mix: [18, 34, 48] },
];

export default function Marimekko({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<{ m: number; s: number } | null>(null);

  const W = 310;
  const H = 168;
  const gap = 2;
  const totalShare = MARKETS.reduce((a, m) => a + m.share, 0) || 1;
  const usableW = W - gap * (MARKETS.length - 1);

  let cursor = 0;
  const cols = MARKETS.map((m) => {
    const w = (m.share / totalShare) * usableW;
    const x0 = cursor;
    cursor += w + gap;
    return { m, w, x0 };
  });

  const active = hover ? MARKETS[hover.m] : null;

  return (
    <div
      style={{
        width: 344,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>Revenue by region × segment</div>
      </div>
      <div style={{ marginTop: 3, height: 15, fontSize: 10.5, color: t.muted, fontFamily: "ui-monospace, monospace", fontVariantNumeric: "tabular-nums" }}>
        {active && hover
          ? `${active.name} · ${SEGMENTS[hover.s].label} ${active.mix[hover.s]}% of ${active.share}% share`
          : "Width = region share · Height = segment mix"}
      </div>

      <svg width={W} height={H + 18} style={{ display: "block", marginTop: 8 }}>
        {cols.map(({ m, w, x0 }, mi) => {
          let yc = 0;
          return (
            <g key={m.name}>
              {m.mix.map((pct, si) => {
                const h = (pct / 100) * H;
                const y0 = yc;
                yc += h;
                const isHover = hover?.m === mi && hover?.s === si;
                const dim = hover !== null && !isHover;
                return (
                  <g key={si} onMouseEnter={() => setHover({ m: mi, s: si })} onMouseLeave={() => setHover(null)}>
                    <rect
                      x={x0}
                      y={y0}
                      width={w}
                      height={Math.max(h - 1.5, 1)}
                      rx="3"
                      fill={SEGMENTS[si].color}
                      opacity={dim ? 0.3 : isHover ? 1 : 0.86}
                      style={{ transition: "opacity 0.15s ease" }}
                    />
                    {h > 22 && w > 40 && (
                      <text
                        x={x0 + 7}
                        y={y0 + 15}
                        fontSize="10"
                        fill="#ffffff"
                        fontFamily="ui-monospace, monospace"
                        style={{ pointerEvents: "none", fontVariantNumeric: "tabular-nums" }}
                      >
                        {pct}%
                      </text>
                    )}
                  </g>
                );
              })}
              <text x={x0 + w / 2} y={H + 13} textAnchor="middle" fontSize="9.5" fill={t.ink2} fontFamily="ui-monospace, monospace">
                {m.name}
              </text>
            </g>
          );
        })}
      </svg>

      <div style={{ display: "flex", gap: 14, marginTop: 10 }}>
        {SEGMENTS.map((s) => (
          <span key={s.label} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: t.ink2 }}>
            <span style={{ width: 8, height: 8, borderRadius: 2, background: s.color }} />
            {s.label}
          </span>
        ))}
        <span style={{ marginLeft: "auto", fontFamily: "ui-monospace, monospace", fontSize: 10, color: t.muted }}>$48.2M</span>
      </div>
    </div>
  );
}
