"use client";

// Time to Value — single file, no dependencies besides React 18+.
// Copy this file into your app as components/time-to-value.tsx and render <TimeToValue />.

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

// share of each cohort reaching first value ("first dashboard shared") in each window
const BUCKETS = ["Day 0", "1–2d", "3–7d", "8–14d", "15d+", "Never"];

const COHORTS: { label: string; size: number; dist: number[]; median: number }[] = [
  { label: "Sep signups", size: 1842, dist: [18, 24, 21, 11, 6, 20], median: 3.4 },
  { label: "Oct signups", size: 2106, dist: [22, 27, 21, 9, 5, 16], median: 2.6 },
  { label: "Nov signups", size: 2284, dist: [29, 28, 18, 7, 3, 15], median: 1.8 },
];

export default function TimeToValue({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [sel, setSel] = useState<number>(2);
  const [hover, setHover] = useState<number | null>(null);

  const c = COHORTS[sel];
  const within2 = c.dist[0] + c.dist[1];
  const prev = COHORTS[Math.max(sel - 1, 0)];
  const prevWithin2 = prev.dist[0] + prev.dist[1];
  const delta = within2 - prevWithin2;
  const max = Math.max(...COHORTS.flatMap((x) => x.dist), 1);

  const shade = (i: number) => {
    if (i === BUCKETS.length - 1) return t.bad;
    return t.accent;
  };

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
            Time to first value
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 7, marginTop: 4 }}>
            <span style={{ fontSize: 27, fontWeight: 600, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>{c.median.toFixed(1)}</span>
            <span style={{ fontSize: 11.5, color: t.muted }}>days median</span>
          </div>
        </div>
        <div style={{ marginLeft: "auto", textAlign: "right" }}>
          <div style={{ fontSize: 9.5, letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>Within 2 days</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 5, justifyContent: "flex-end", marginTop: 3 }}>
            <span style={{ fontSize: 15, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{within2}%</span>
            {sel > 0 && (
              <span style={{ fontSize: 10, fontFamily: MONO, color: delta >= 0 ? t.ok : t.bad, fontVariantNumeric: "tabular-nums" }}>
                {delta >= 0 ? "+" : "−"}
                {Math.abs(delta)}
              </span>
            )}
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 4, marginTop: 12 }}>
        {COHORTS.map((x, i) => (
          <button
            key={x.label}
            aria-label={`Show ${x.label}`}
            onClick={() => setSel(i)}
            style={{
              border: `1px solid ${sel === i ? t.ink2 : t.line}`,
              background: sel === i ? t.panel : "transparent",
              color: sel === i ? t.ink : t.muted,
              borderRadius: 999,
              padding: "3px 9px",
              fontSize: 10.5,
              cursor: "pointer",
            }}
          >
            {x.label.replace(" signups", "")}
          </button>
        ))}
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 10, color: t.muted, alignSelf: "center", fontVariantNumeric: "tabular-nums" }}>
          n = {c.size.toLocaleString()}
        </span>
      </div>

      <div style={{ display: "grid", gap: 7, marginTop: 14 }}>
        {BUCKETS.map((b, i) => {
          const v = c.dist[i];
          const pv = prev.dist[i];
          const active = hover === i;
          return (
            <div
              key={b}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 11 }}
            >
              <span style={{ width: 42, fontFamily: MONO, fontSize: 10, color: active ? t.ink : t.muted }}>{b}</span>
              <div style={{ flex: 1, position: "relative", height: 14, borderRadius: 4, background: t.panel }}>
                {sel > 0 && (
                  <div
                    style={{
                      position: "absolute",
                      top: -2,
                      bottom: -2,
                      left: `${(pv / max) * 100}%`,
                      width: 1.5,
                      background: t.ink2,
                      opacity: 0.6,
                    }}
                    title={`${prev.label}: ${pv}%`}
                  />
                )}
                <div
                  style={{
                    width: `${(v / max) * 100}%`,
                    height: "100%",
                    borderRadius: 4,
                    background: shade(i),
                    opacity: active ? 1 : i === BUCKETS.length - 1 ? 0.6 : 0.35 + (1 - i / BUCKETS.length) * 0.5,
                    transition: "width .3s ease, opacity .12s ease",
                  }}
                />
              </div>
              <span style={{ width: 32, textAlign: "right", fontFamily: MONO, fontSize: 10.5, color: t.ink, fontVariantNumeric: "tabular-nums" }}>{v}%</span>
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", marginTop: 13, paddingTop: 11, borderTop: `1px solid ${t.line}`, fontSize: 10.5, color: t.muted }}>
        <span>First value = first shared dashboard</span>
        {sel > 0 && <span style={{ marginLeft: "auto", fontFamily: MONO }}>| = {prev.label.split(" ")[0]}</span>}
      </div>
    </div>
  );
}
