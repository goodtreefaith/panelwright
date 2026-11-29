"use client";

// Sales Calendar — single file, no dependencies besides React 18+.
// Copy this file into your app as components/sales-calendar.tsx and render <SalesCalendar />.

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
const DOW = ["M", "T", "W", "T", "F", "S", "S"];

// Deals closed per day, November 2026 (Nov 1 is a Sunday → 6 leading blanks on a Monday-first grid)
const DEALS: number[] = [
  0, 4, 7, 6, 9, 5, 1, 0, 8, 11, 10, 12, 7, 2, 1, 9, 13, 12, 15, 9, 1, 0, 11, 14, 8, 10, 6, 0, 3, 12,
];
const OFFSET = 6;
const TODAY = 29;
const AVG_DEAL = 3280;

export default function SalesCalendar({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [sel, setSel] = useState<number>(19);

  const max = Math.max(...DEALS, 1);
  const total = DEALS.reduce((a, b) => a + b, 0);
  const best = DEALS.indexOf(max) + 1;
  const cells: (number | null)[] = [...Array.from({ length: OFFSET }, () => null), ...DEALS.map((_, i) => i + 1)];
  while (cells.length % 7 !== 0) cells.push(null);

  const selDeals = DEALS[sel - 1] ?? 0;

  return (
    <div
      style={{
        width: 340,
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
        <div style={{ fontSize: 12, fontWeight: 600 }}>Deals closed · Nov 2026</div>
        <div style={{ marginLeft: "auto", fontSize: 10, color: t.muted, fontFamily: MONO }}>best day: Nov {best}</div>
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 7, marginTop: 5 }}>
        <span style={{ fontSize: 27, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{total}</span>
        <span style={{ fontSize: 11.5, color: t.muted }}>deals</span>
        <span style={{ fontSize: 11.5, color: t.ink2, marginLeft: "auto", fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
          ≈ ${((total * AVG_DEAL) / 1000).toFixed(0)}k booked
        </span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 3, marginTop: 14 }}>
        {DOW.map((d, i) => (
          <div key={i} style={{ fontSize: 9, color: t.muted, textAlign: "center", fontFamily: MONO, paddingBottom: 2 }}>
            {d}
          </div>
        ))}
        {cells.map((d, i) => {
          if (d === null) return <div key={`b${i}`} style={{ height: 34 }} />;
          const v = DEALS[d - 1];
          const k = v / max;
          const isSel = sel === d;
          const future = d > TODAY;
          return (
            <button
              key={d}
              aria-label={`Nov ${d}: ${v} deals`}
              onClick={() => setSel(d)}
              style={{
                all: "unset",
                boxSizing: "border-box",
                height: 34,
                borderRadius: 5,
                position: "relative",
                cursor: "pointer",
                background: v === 0 ? t.panel : `color-mix(in srgb, ${t.accent} ${Math.round(14 + k * 76)}%, ${t.panel})`,
                outline: isSel ? `1.5px solid ${t.ink}` : d === TODAY ? `1.5px dashed ${t.muted}` : "none",
                outlineOffset: 1,
                opacity: future ? 0.5 : 1,
              }}
            >
              <span style={{ position: "absolute", top: 3, left: 4, fontSize: 8.5, fontFamily: MONO, color: k > 0.55 ? t.bg : t.muted, opacity: k > 0.55 ? 0.8 : 1 }}>
                {d}
              </span>
              <span
                style={{
                  position: "absolute",
                  bottom: 3,
                  right: 4,
                  fontSize: 10.5,
                  fontWeight: 600,
                  fontVariantNumeric: "tabular-nums",
                  color: k > 0.55 ? t.bg : v === 0 ? t.muted : t.ink2,
                }}
              >
                {v}
              </span>
            </button>
          );
        })}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 13, paddingTop: 11, borderTop: `1px solid ${t.line}` }}>
        <span style={{ fontSize: 9.5, color: t.muted, fontFamily: MONO }}>0</span>
        <div style={{ width: 86, height: 4, borderRadius: 999, background: `linear-gradient(90deg, ${t.panel}, ${t.accent})` }} />
        <span style={{ fontSize: 9.5, color: t.muted, fontFamily: MONO }}>{max}</span>
        <span style={{ marginLeft: "auto", fontSize: 10.5, color: t.ink2 }}>
          Nov {sel} · <b style={{ color: t.ink, fontVariantNumeric: "tabular-nums" }}>{selDeals}</b> deals
        </span>
      </div>
    </div>
  );
}
