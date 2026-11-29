"use client";

// Top Pages — single file, no dependencies besides React 18+.
// Copy this file into your app as components/top-pages.tsx and render <TopPages />.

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

type Page = { path: string; views: number; time: string; bounce: number };

const PAGES: Page[] = [
  { path: "/", views: 48210, time: "1m 12s", bounce: 41.2 },
  { path: "/pricing", views: 21840, time: "2m 04s", bounce: 33.8 },
  { path: "/docs/quickstart", views: 17325, time: "4m 36s", bounce: 22.5 },
  { path: "/blog/ship-fast", views: 12980, time: "3m 18s", bounce: 58.9 },
  { path: "/changelog", views: 8604, time: "0m 54s", bounce: 64.3 },
  { path: "/signup", views: 6120, time: "1m 41s", bounce: 27.6 },
];

type SortKey = "views" | "bounce";

export default function TopPages({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [sort, setSort] = useState<SortKey>("views");
  const [hover, setHover] = useState<string | null>(null);

  const rows = [...PAGES].sort((a, b) => (sort === "views" ? b.views - a.views : b.bounce - a.bounce));
  const max = Math.max(...PAGES.map((p) => p.views), 1);
  const totalViews = PAGES.reduce((a, p) => a + p.views, 0);
  const avgBounce = PAGES.reduce((a, p) => a + p.bounce * p.views, 0) / (totalViews || 1);

  const bounceColor = (b: number) => (b > 55 ? t.bad : b > 40 ? t.warn : t.ok);

  const headBtn = (key: SortKey, label: string, width: number) => (
    <button
      aria-label={`Sort by ${label}`}
      onClick={() => setSort(key)}
      style={{
        all: "unset",
        cursor: "pointer",
        width,
        textAlign: "right",
        color: sort === key ? t.ink : t.muted,
        fontWeight: sort === key ? 600 : 400,
      }}
    >
      {label}
      {sort === key ? " ↓" : ""}
    </button>
  );

  return (
    <div
      style={{
        width: 360,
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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Top pages</div>
        <div style={{ marginLeft: "auto", fontSize: 10, color: t.muted }}>last 7 days</div>
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 7, marginTop: 5 }}>
        <span style={{ fontSize: 27, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>
          {totalViews.toLocaleString()}
        </span>
        <span style={{ fontSize: 11.5, color: t.muted }}>page views</span>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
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
        <span style={{ flex: 1 }}>Page</span>
        {headBtn("views", "Views", 52)}
        <span style={{ width: 54, textAlign: "right" }}>Avg time</span>
        {headBtn("bounce", "Bounce", 52)}
      </div>

      <div style={{ display: "grid" }}>
        {rows.map((p) => (
          <div
            key={p.path}
            onMouseEnter={() => setHover(p.path)}
            onMouseLeave={() => setHover(null)}
            style={{
              padding: "8px 0 7px",
              borderBottom: `1px solid ${t.line}`,
              background: hover === p.path ? t.panel : "transparent",
              margin: "0 -6px",
              paddingLeft: 6,
              paddingRight: 6,
              borderRadius: 4,
              transition: "background .12s ease",
            }}
          >
            <div style={{ display: "flex", alignItems: "baseline", fontSize: 11.5 }}>
              <span
                style={{
                  flex: 1,
                  minWidth: 0,
                  fontFamily: MONO,
                  fontSize: 11,
                  color: t.ink,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {p.path}
              </span>
              <span style={{ width: 52, textAlign: "right", fontFamily: MONO, fontSize: 10.5, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>
                {p.views >= 10000 ? `${(p.views / 1000).toFixed(1)}k` : p.views.toLocaleString()}
              </span>
              <span style={{ width: 54, textAlign: "right", fontFamily: MONO, fontSize: 10.5, color: t.muted, fontVariantNumeric: "tabular-nums" }}>
                {p.time}
              </span>
              <span
                style={{
                  width: 52,
                  textAlign: "right",
                  fontFamily: MONO,
                  fontSize: 10.5,
                  color: bounceColor(p.bounce),
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {p.bounce.toFixed(1)}%
              </span>
            </div>
            <div style={{ height: 3, borderRadius: 999, background: t.line, marginTop: 6, overflow: "hidden" }}>
              <div
                style={{
                  width: `${(p.views / max) * 100}%`,
                  height: "100%",
                  borderRadius: 999,
                  background: t.accent,
                  opacity: hover === p.path ? 1 : 0.6,
                  transition: "opacity .12s ease",
                }}
              />
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", marginTop: 11, fontSize: 10.5, color: t.muted }}>
        <span>
          Weighted bounce <b style={{ color: t.ink2, fontWeight: 550, fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>{avgBounce.toFixed(1)}%</b>
        </span>
        <span style={{ marginLeft: "auto", fontFamily: MONO }}>6 of 214 pages</span>
      </div>
    </div>
  );
}
