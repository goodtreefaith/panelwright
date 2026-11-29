"use client";

// Traffic Sources — single file, no dependencies besides React 18+.
// Copy this file into your app as components/traffic-sources.tsx and render <TrafficSources />.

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

type Source = { key: string; label: string; visits: number; delta: number; detail: string };

const SOURCES: Source[] = [
  { key: "direct", label: "Direct", visits: 18420, delta: 4.2, detail: "typed URL, bookmarks, desktop app" },
  { key: "organic", label: "Organic search", visits: 14260, delta: 11.8, detail: "Google 81% · Bing 11% · DuckDuckGo 8%" },
  { key: "referral", label: "Referral", visits: 6840, delta: -3.6, detail: "news.ycombinator.com, github.com, dev.to" },
  { key: "social", label: "Social", visits: 4310, delta: -8.9, detail: "X 46% · LinkedIn 31% · Reddit 23%" },
];

// Small stroke arrow used for trend deltas (0 = up, 180 = down).
function Arrow({ deg = 0, size = 9 }: { deg?: number; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 10 10"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      style={{ display: "inline-block", verticalAlign: "-1px", transform: `rotate(${deg}deg)`, flexShrink: 0 }}
    >
      <path d="M5 8.5V1.8M2 4.6l3-3 3 3" />
    </svg>
  );
}

export default function TrafficSources({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [active, setActive] = useState<string>("organic");
  const [range, setRange] = useState<"7d" | "30d">("30d");

  const factor = range === "30d" ? 1 : 0.24;
  const rows = SOURCES.map((s) => ({ ...s, v: Math.round(s.visits * factor) }));
  const total = rows.reduce((a, r) => a + r.v, 0);
  const max = Math.max(...rows.map((r) => r.v), 1);
  const current = rows.find((r) => r.key === active) ?? rows[0];

  return (
    <div
      style={{
        width: 352,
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
          <div style={{ fontSize: 12, fontWeight: 600, color: t.ink }}>
            Traffic sources
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 7, marginTop: 4 }}>
            <span style={{ fontSize: 27, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
              {total.toLocaleString()}
            </span>
            <span style={{ fontSize: 11.5, color: t.muted }}>sessions</span>
          </div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 2, background: t.panel, padding: 2, borderRadius: 7 }}>
          {(["7d", "30d"] as const).map((r) => (
            <button
              key={r}
              aria-label={`Show last ${r}`}
              onClick={() => setRange(r)}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 8px",
                fontSize: 10,
                fontFamily: MONO,
                cursor: "pointer",
                background: range === r ? t.bg : "transparent",
                color: range === r ? t.ink : t.muted,
                boxShadow: range === r ? "0 1px 2px rgba(0,0,0,.08)" : "none",
              }}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Stacked share strip */}
      <div style={{ display: "flex", height: 6, borderRadius: 999, overflow: "hidden", gap: 2, marginTop: 14 }}>
        {rows.map((r, i) => (
          <div
            key={r.key}
            style={{
              width: `${(r.v / (total || 1)) * 100}%`,
              background: t.accent,
              opacity: active === r.key ? 1 : 0.28 + (3 - i) * 0.1,
              transition: "opacity .15s ease",
            }}
          />
        ))}
      </div>

      <div style={{ display: "grid", gap: 4, marginTop: 14 }}>
        {rows.map((r) => {
          const share = (r.v / (total || 1)) * 100;
          const isActive = active === r.key;
          return (
            <button
              key={r.key}
              aria-label={`Select ${r.label}`}
              onClick={() => setActive(r.key)}
              style={{
                all: "unset",
                boxSizing: "border-box",
                cursor: "pointer",
                padding: "7px 8px",
                borderRadius: 8,
                background: isActive ? t.panel : "transparent",
                transition: "background .15s ease",
              }}
            >
              <div style={{ display: "flex", alignItems: "baseline", fontSize: 11.5, marginBottom: 5 }}>
                <span style={{ color: isActive ? t.ink : t.ink2, fontWeight: isActive ? 600 : 450 }}>{r.label}</span>
                <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
                  {r.v.toLocaleString()}
                </span>
                <span style={{ width: 42, textAlign: "right", fontFamily: MONO, fontSize: 11, color: t.ink, fontVariantNumeric: "tabular-nums" }}>
                  {share.toFixed(1)}%
                </span>
                <span
                  style={{
                    width: 50,
                    textAlign: "right",
                    fontFamily: MONO,
                    fontSize: 10,
                    color: r.delta >= 0 ? t.ok : t.bad,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  <Arrow deg={r.delta >= 0 ? 0 : 180} /> {Math.abs(r.delta).toFixed(1)}%
                </span>
              </div>
              <div style={{ height: 5, borderRadius: 999, background: t.line, overflow: "hidden" }}>
                <div
                  style={{
                    width: `${(r.v / max) * 100}%`,
                    height: "100%",
                    borderRadius: 999,
                    background: isActive ? t.accent : t.ink2,
                    opacity: isActive ? 1 : 0.45,
                    transition: "width .3s ease, background .15s ease",
                  }}
                />
              </div>
            </button>
          );
        })}
      </div>

      <div
        style={{
          marginTop: 12,
          paddingTop: 11,
          borderTop: `1px solid ${t.line}`,
          display: "flex",
          gap: 8,
          fontSize: 10.5,
          color: t.muted,
          alignItems: "baseline",
        }}
      >
        <span style={{ fontFamily: MONO, fontSize: 9.5, letterSpacing: "0.08em", textTransform: "uppercase" }}>{current.label}</span>
        <span style={{ color: t.ink2, flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {current.detail}
        </span>
      </div>
    </div>
  );
}
