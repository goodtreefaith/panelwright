"use client";

// Search Queries — single file, no dependencies besides React 18+.
// Copy this file into your app as components/search-queries.tsx and render <SearchQueries />.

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

type Query = { q: string; volume: number; ctr: number; zero: boolean };

const QUERIES: Query[] = [
  { q: "export to csv", volume: 1842, ctr: 71.4, zero: false },
  { q: "invite teammate", volume: 1316, ctr: 64.9, zero: false },
  { q: "sso okta setup", volume: 904, ctr: 58.2, zero: false },
  { q: "dark mode", volume: 688, ctr: 0, zero: true },
  { q: "api rate limits", volume: 612, ctr: 49.6, zero: false },
  { q: "invoice pdf", volume: 547, ctr: 12.3, zero: false },
  { q: "slack integration", volume: 431, ctr: 66.0, zero: false },
  { q: "bulk delete", volume: 376, ctr: 0, zero: true },
];

export default function SearchQueries({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [onlyZero, setOnlyZero] = useState(false);
  const [hover, setHover] = useState<string | null>(null);

  const rows = QUERIES.filter((r) => !onlyZero || r.zero);
  const totalVol = QUERIES.reduce((a, r) => a + r.volume, 0);
  const zeroVol = QUERIES.filter((r) => r.zero).reduce((a, r) => a + r.volume, 0);
  const max = Math.max(...QUERIES.map((r) => r.volume), 1);
  const zeroRate = (zeroVol / (totalVol || 1)) * 100;

  return (
    <div
      style={{
        width: 356,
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
            In-app search · 7 days
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 7, marginTop: 4 }}>
            <span style={{ fontSize: 27, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{totalVol.toLocaleString()}</span>
            <span style={{ fontSize: 11.5, color: t.muted }}>searches</span>
          </div>
        </div>
        <div style={{ marginLeft: "auto", textAlign: "right" }}>
          <div style={{ fontSize: 9.5, letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Zero results</div>
          <div style={{ fontSize: 15, fontWeight: 600, marginTop: 3, color: zeroRate > 10 ? t.bad : t.warn, fontVariantNumeric: "tabular-nums" }}>
            {zeroRate.toFixed(1)}%
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 2, background: t.panel, padding: 2, borderRadius: 7, marginTop: 12, width: "fit-content" }}>
        {([false, true] as const).map((z) => (
          <button
            key={String(z)}
            aria-label={z ? "Show only zero-result queries" : "Show all queries"}
            onClick={() => setOnlyZero(z)}
            style={{
              border: 0,
              borderRadius: 5,
              padding: "3px 9px",
              fontSize: 10,
              fontFamily: MONO,
              cursor: "pointer",
              background: onlyZero === z ? t.bg : "transparent",
              color: onlyZero === z ? t.ink : t.muted,
              boxShadow: onlyZero === z ? "0 1px 2px rgba(0,0,0,.08)" : "none",
            }}
          >
            {z ? "zero-result" : "all"}
          </button>
        ))}
      </div>

      <div
        style={{
          display: "flex",
          marginTop: 12,
          paddingBottom: 6,
          borderBottom: `1px solid ${t.line}`,
          fontSize: 9.5,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          fontFamily: MONO,
          color: t.muted,
        }}
      >
        <span style={{ flex: 1 }}>Query</span>
        <span style={{ width: 52, textAlign: "right" }}>Volume</span>
        <span style={{ width: 48, textAlign: "right" }}>CTR</span>
      </div>

      {rows.map((r) => {
        const active = hover === r.q;
        return (
          <div
            key={r.q}
            onMouseEnter={() => setHover(r.q)}
            onMouseLeave={() => setHover(null)}
            style={{
              padding: "7px 6px 6px",
              margin: "0 -6px",
              borderBottom: `1px solid ${t.line}`,
              background: active ? t.panel : "transparent",
              transition: "background .12s ease",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontFamily: MONO, fontSize: 11, color: t.ink, flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {r.q}
              </span>
              {r.zero && (
                <span
                  style={{
                    fontFamily: MONO,
                    fontSize: 8.5,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: t.bad,
                    background: `${t.bad}14`,
                    border: `1px solid ${t.bad}40`,
                    padding: "0 4px",
                    borderRadius: 4,
                  }}
                >
                  0 results
                </span>
              )}
              <span style={{ width: 52, textAlign: "right", fontFamily: MONO, fontSize: 10.5, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>
                {r.volume.toLocaleString()}
              </span>
              <span
                style={{
                  width: 48,
                  textAlign: "right",
                  fontFamily: MONO,
                  fontSize: 10.5,
                  color: r.zero ? t.muted : r.ctr < 20 ? t.warn : t.ink2,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {r.zero ? "—" : `${r.ctr.toFixed(1)}%`}
              </span>
            </div>
            <div style={{ height: 3, borderRadius: 999, background: t.line, marginTop: 6, overflow: "hidden" }}>
              <div style={{ width: `${(r.volume / max) * 100}%`, height: "100%", background: r.zero ? t.bad : t.accent, opacity: active ? 1 : 0.6, borderRadius: 999 }} />
            </div>
          </div>
        );
      })}

      <div style={{ marginTop: 11, fontSize: 10.5, color: t.muted }}>
        <b style={{ color: t.bad, fontWeight: 600 }}>{zeroVol.toLocaleString()}</b> searches found nothing. Top gap: <span style={{ fontFamily: MONO, color: t.ink2 }}>dark mode</span>
      </div>
    </div>
  );
}
