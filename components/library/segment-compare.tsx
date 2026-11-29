"use client";

// Segment Compare — single file, no dependencies besides React 18+.
// Copy this file into your app as components/segment-compare.tsx and render <SegmentCompare />.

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

type Metric = { label: string; a: number; b: number; fmt: (n: number) => string; lowerIsBetter?: boolean };

const pct = (n: number) => `${n.toFixed(1)}%`;
const usd = (n: number) => `$${n.toLocaleString()}`;

const PAIRS: Record<string, { a: string; b: string; metrics: Metric[] }> = {
  motion: {
    a: "Self-serve",
    b: "Sales-led",
    metrics: [
      { label: "Activation rate", a: 46.2, b: 71.8, fmt: pct },
      { label: "Avg contract", a: 1180, b: 14600, fmt: usd },
      { label: "Logo churn / mo", a: 3.1, b: 0.9, fmt: pct, lowerIsBetter: true },
      { label: "90-day retention", a: 58.4, b: 86.2, fmt: pct },
      { label: "Expansion rate", a: 6.8, b: 14.3, fmt: pct },
    ],
  },
  region: {
    a: "North America",
    b: "EMEA",
    metrics: [
      { label: "Activation rate", a: 52.4, b: 48.1, fmt: pct },
      { label: "Avg contract", a: 4850, b: 3920, fmt: usd },
      { label: "Logo churn / mo", a: 1.8, b: 2.4, fmt: pct, lowerIsBetter: true },
      { label: "90-day retention", a: 71.2, b: 66.9, fmt: pct },
      { label: "Expansion rate", a: 9.1, b: 7.6, fmt: pct },
    ],
  },
};

export default function SegmentCompare({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [pair, setPair] = useState<"motion" | "region">("motion");
  const p = PAIRS[pair];

  let aWins = 0;
  let bWins = 0;
  p.metrics.forEach((m) => {
    const aBetter = m.lowerIsBetter ? m.a < m.b : m.a > m.b;
    if (aBetter) aWins += 1;
    else bWins += 1;
  });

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
      <div style={{ display: "flex", alignItems: "center" }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>Segment comparison</div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 2, background: t.panel, padding: 2, borderRadius: 7 }}>
          {(["motion", "region"] as const).map((k) => (
            <button
              key={k}
              aria-label={`Compare by ${k}`}
              aria-pressed={pair === k}
              onClick={() => setPair(k)}
              style={{
                border: 0,
                borderRadius: 5,
                padding: "3px 8px",
                fontSize: 10,
                fontFamily: MONO,
                cursor: "pointer",
                background: pair === k ? t.bg : "transparent",
                color: pair === k ? t.ink : t.muted,
                boxShadow: pair === k ? "0 1px 2px rgba(0,0,0,.08)" : "none",
              }}
            >
              {k}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 14 }}>
        <Head t={t} name={p.a} wins={aWins} color={t.accent} />
        <Head t={t} name={p.b} wins={bWins} color={t.ink2} align="right" />
      </div>

      <div style={{ display: "grid", gap: 12, marginTop: 14 }}>
        {p.metrics.map((m) => {
          const aBetter = m.lowerIsBetter ? m.a < m.b : m.a > m.b;
          const hi = Math.max(m.a, m.b, 1);
          return (
            <div key={m.label}>
              <div style={{ fontSize: 10, textAlign: "center", fontFamily: MONO, letterSpacing: "0.08em", textTransform: "uppercase", color: t.muted, marginBottom: 5 }}>
                {m.label}
                {m.lowerIsBetter ? " · lower is better" : ""}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 3, alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, justifyContent: "flex-end" }}>
                  <span
                    style={{
                      fontFamily: MONO,
                      fontSize: 10.5,
                      fontWeight: aBetter ? 600 : 400,
                      color: aBetter ? t.ink : t.muted,
                      fontVariantNumeric: "tabular-nums",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {m.fmt(m.a)}
                  </span>
                  <div style={{ width: 66, height: 8, borderRadius: "999px 0 0 999px", background: t.panel, display: "flex", justifyContent: "flex-end" }}>
                    <div
                      style={{
                        width: `${(m.a / hi) * 100}%`,
                        height: "100%",
                        borderRadius: "999px 0 0 999px",
                        background: t.accent,
                        opacity: aBetter ? 1 : 0.4,
                        transition: "width .3s ease",
                      }}
                    />
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 66, height: 8, borderRadius: "0 999px 999px 0", background: t.panel }}>
                    <div
                      style={{
                        width: `${(m.b / hi) * 100}%`,
                        height: "100%",
                        borderRadius: "0 999px 999px 0",
                        background: t.ink2,
                        opacity: aBetter ? 0.35 : 0.85,
                        transition: "width .3s ease",
                      }}
                    />
                  </div>
                  <span
                    style={{
                      fontFamily: MONO,
                      fontSize: 10.5,
                      fontWeight: aBetter ? 400 : 600,
                      color: aBetter ? t.muted : t.ink,
                      fontVariantNumeric: "tabular-nums",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {m.fmt(m.b)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", marginTop: 14, paddingTop: 11, borderTop: `1px solid ${t.line}`, fontSize: 10.5, color: t.muted }}>
        <span>Bold = better side per metric</span>
        <span style={{ marginLeft: "auto", fontFamily: MONO, fontVariantNumeric: "tabular-nums" }}>
          {aWins}–{bWins}
        </span>
      </div>
    </div>
  );
}

function Head({ t, name, wins, color, align }: { t: (typeof THEME)["light"]; name: string; wins: number; color: string; align?: "right" }) {
  return (
    <div style={{ textAlign: align ?? "left", background: t.panel, borderRadius: 8, padding: "8px 10px" }}>
      <div style={{ fontSize: 11.5, fontWeight: 600, display: "flex", alignItems: "center", gap: 6, justifyContent: align === "right" ? "flex-end" : "flex-start" }}>
        <span style={{ width: 7, height: 7, borderRadius: 999, background: color, flexShrink: 0 }} />
        {name}
      </div>
      <div style={{ fontFamily: MONO, fontSize: 9.5, color: t.muted, marginTop: 2 }}>
        wins {wins} of 5
      </div>
    </div>
  );
}
