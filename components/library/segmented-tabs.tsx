"use client";

// Segmented Tabs — single file, no dependencies besides React 18+.
// Copy this file into your app as components/segmented-tabs.tsx and render <SegmentedTabs />.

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

type Tab = { key: string; label: string; stat: string; delta: string; up: boolean; rows: { k: string; v: string }[] };

const TABS: Tab[] = [
  {
    key: "day", label: "Day", stat: "1,842", delta: "+6.2%", up: true,
    rows: [{ k: "Peak hour", v: "2 PM · 214" }, { k: "Top page", v: "/pricing" }, { k: "Bounce", v: "38.4%" }],
  },
  {
    key: "week", label: "Week", stat: "12,906", delta: "+3.1%", up: true,
    rows: [{ k: "Peak day", v: "Wed · 2,310" }, { k: "Top page", v: "/docs/start" }, { k: "Bounce", v: "41.0%" }],
  },
  {
    key: "month", label: "Month", stat: "51,370", delta: "−1.8%", up: false,
    rows: [{ k: "Peak week", v: "Nov 10 · 13.8k" }, { k: "Top page", v: "/blog/launch" }, { k: "Bounce", v: "43.2%" }],
  },
  {
    key: "year", label: "Year", stat: "612k", delta: "+24.7%", up: true,
    rows: [{ k: "Peak month", v: "Mar · 71.2k" }, { k: "Top page", v: "/" }, { k: "Bounce", v: "44.9%" }],
  },
];

export default function SegmentedTabs({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [idx, setIdx] = useState(1);
  const tab = TABS[idx];
  const n = TABS.length;

  return (
    <div
      style={{
        width: 330,
        background: t.bg,
        border: `1px solid ${t.line}`,
        borderRadius: 14,
        padding: 16,
        color: t.ink,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div
        role="tablist"
        aria-label="Time range"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") setIdx((i) => (i + 1) % n);
          if (e.key === "ArrowLeft") setIdx((i) => (i + n - 1) % n);
        }}
        style={{ position: "relative", display: "flex", background: t.panel, borderRadius: 10, padding: 3 }}
      >
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 3,
            bottom: 3,
            left: 3,
            width: `calc((100% - 6px) / ${n})`,
            transform: `translateX(${idx * 100}%)`,
            transition: "transform 0.28s cubic-bezier(.3,.8,.3,1)",
            background: t.bg,
            borderRadius: 8,
            boxShadow: `0 0 0 1px ${t.line}, 0 1px 3px rgba(0,0,0,.08)`,
          }}
        />
        {TABS.map((x, i) => (
          <button
            key={x.key}
            role="tab"
            aria-selected={idx === i}
            aria-label={`${x.label} view`}
            tabIndex={idx === i ? 0 : -1}
            onClick={() => setIdx(i)}
            style={{
              position: "relative",
              flex: 1,
              border: "none",
              background: "transparent",
              padding: "7px 0",
              fontSize: 12,
              fontWeight: idx === i ? 600 : 500,
              color: idx === i ? t.ink : t.muted,
              cursor: "pointer",
              fontFamily: "inherit",
              transition: "color 0.2s ease",
            }}
          >
            {x.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" key={tab.key} style={{ marginTop: 16 }}>
        <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>
          Unique visitors · {tab.label.toLowerCase()}
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginTop: 2 }}>
          <span style={{ fontSize: 32, fontWeight: 600, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums" }}>{tab.stat}</span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontFamily: MONO, fontSize: 12, color: tab.up ? t.ok : t.bad, fontVariantNumeric: "tabular-nums" }}>
            <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={tab.up ? "M6 10 V2 M2.5 5.5 L6 2 L9.5 5.5" : "M6 2 V10 M2.5 6.5 L6 10 L9.5 6.5"} />
            </svg>
            {tab.delta}
          </span>
        </div>

        <div style={{ marginTop: 12, border: `1px solid ${t.line}`, borderRadius: 10, overflow: "hidden" }}>
          {tab.rows.map((r, i) => (
            <div key={r.k} style={{ display: "flex", padding: "8px 12px", fontSize: 11.5, borderTop: i === 0 ? "none" : `1px solid ${t.line}` }}>
              <span style={{ color: t.muted }}>{r.k}</span>
              <span style={{ marginLeft: "auto", fontFamily: MONO, color: t.ink2, fontVariantNumeric: "tabular-nums" }}>{r.v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
