"use client";

// Correlation Matrix — single file, no dependencies besides React 18+.
// Copy this file into your app as components/correlation-matrix.tsx and render <CorrelationMatrix />.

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

const VARS: string[] = ["Visits", "Signups", "Revenue", "Churn"];

const M: number[][] = [
  [1.0, 0.82, 0.64, -0.21],
  [0.82, 1.0, 0.71, -0.34],
  [0.64, 0.71, 1.0, -0.58],
  [-0.21, -0.34, -0.58, 1.0],
];

function describe(r: number): string {
  const a = Math.abs(r);
  const s = a >= 0.8 ? "very strong" : a >= 0.6 ? "strong" : a >= 0.4 ? "moderate" : a >= 0.2 ? "weak" : "negligible";
  return `${s} ${r >= 0 ? "positive" : "negative"}`;
}

export default function CorrelationMatrix({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [hover, setHover] = useState<[number, number] | null>(null);

  const cell = 56;
  // Positive → accent, negative → bad; intensity = |r|.
  const bgFor = (r: number) => {
    const a = Math.min(1, Math.abs(r));
    const base = r >= 0 ? t.accent : t.bad;
    const pct = Math.round(a * 85);
    return `color-mix(in srgb, ${base} ${pct}%, ${t.panel})`;
  };

  const sel = hover ?? [2, 3];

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
      <div style={{ display: "flex", alignItems: "baseline" }}>
        <div style={{ fontSize: 12, fontWeight: 600 }}>Metric correlations</div>
        <span style={{ marginLeft: "auto", fontSize: 9.5, color: t.muted, fontFamily: MONO }}>Pearson r · 90d</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: `50px repeat(4, ${cell}px)`, gap: 3, marginTop: 14, alignItems: "center" }}>
        <div />
        {VARS.map((v, j) => (
          <div
            key={v}
            style={{
              fontSize: 9.5,
              fontFamily: MONO,
              textAlign: "center",
              color: sel[1] === j ? t.ink : t.muted,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              paddingBottom: 3,
            }}
          >
            {v}
          </div>
        ))}
        {VARS.map((rv, i) => (
          <div key={rv} style={{ display: "contents" }}>
            <div style={{ fontSize: 9.5, fontFamily: MONO, color: sel[0] === i ? t.ink : t.muted, textAlign: "right", paddingRight: 4, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {rv}
            </div>
            {VARS.map((cv, j) => {
              const r = M[i][j];
              const on = hover !== null && hover[0] === i && hover[1] === j;
              const strong = Math.abs(r) > 0.5;
              return (
                <div
                  key={cv}
                  onMouseEnter={() => setHover([i, j])}
                  onMouseLeave={() => setHover(null)}
                  style={{
                    height: cell,
                    borderRadius: 6,
                    background: bgFor(r),
                    display: "grid",
                    placeItems: "center",
                    fontFamily: MONO,
                    fontSize: 12,
                    fontVariantNumeric: "tabular-nums",
                    color: strong ? "#fff" : t.ink,
                    outline: on ? `2px solid ${t.ink}` : "none",
                    outlineOffset: -1,
                    opacity: hover !== null && !on && hover[0] !== i && hover[1] !== j ? 0.55 : 1,
                    transition: "opacity 0.15s ease",
                    cursor: "default",
                  }}
                >
                  {r < 0 ? "−" : ""}{Math.abs(r).toFixed(2)}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div style={{ marginTop: 14, display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 9.5, fontFamily: MONO, color: t.muted }}>−1</span>
        <div style={{ flex: 1, height: 6, borderRadius: 999, background: `linear-gradient(90deg, ${t.bad}, ${t.panel}, ${t.accent})` }} />
        <span style={{ fontSize: 9.5, fontFamily: MONO, color: t.muted }}>+1</span>
      </div>

      <div style={{ marginTop: 12, paddingTop: 10, borderTop: `1px solid ${t.line}`, fontSize: 11, color: t.ink2 }}>
        <b style={{ fontWeight: 600 }}>{VARS[sel[0]]}</b> ↔ <b style={{ fontWeight: 600 }}>{VARS[sel[1]]}</b>:{" "}
        <span style={{ color: t.muted }}>{sel[0] === sel[1] ? "identical" : describe(M[sel[0]][sel[1]])}</span>
      </div>
    </div>
  );
}
