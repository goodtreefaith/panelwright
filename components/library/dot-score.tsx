"use client";

// Dot Score — single file, no dependencies besides React 18+.
// Copy this file into your app as components/dot-score.tsx and render <DotScore />.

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

type Row = { label: string; hint: string; score: number };

const INITIAL: Row[] = [
  { label: "Onboarding", hint: "Time to first value", score: 8 },
  { label: "Reliability", hint: "Uptime and error rate", score: 9 },
  { label: "Performance", hint: "p95 page load", score: 6 },
  { label: "Documentation", hint: "Coverage and clarity", score: 4 },
  { label: "Support", hint: "Median first reply", score: 7 },
];

function verdict(n: number): string {
  if (n >= 8.5) return "Excellent";
  if (n >= 7) return "Strong";
  if (n >= 5) return "Fair";
  return "Needs work";
}

export default function DotScore({ theme = "light" }: { theme?: "light" | "dark" }) {
  const t = THEME[theme];
  const [rows, setRows] = useState<Row[]>(INITIAL);
  const [hover, setHover] = useState<{ r: number; d: number } | null>(null);

  const avg = rows.reduce((a, r) => a + r.score, 0) / (rows.length || 1);
  const colorFor = (n: number) => (n >= 7 ? t.ok : n >= 5 ? t.warn : t.bad);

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
      <div style={{ display: "flex", alignItems: "flex-end" }}>
        <div>
          <div style={{ fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: MONO, color: t.muted }}>
            Product health
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginTop: 2 }}>
            <span style={{ fontSize: 34, fontWeight: 600, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums" }}>
              {avg.toFixed(1)}
            </span>
            <span style={{ fontSize: 14, color: t.muted }}>/ 10</span>
          </div>
        </div>
        <span
          style={{
            marginLeft: "auto",
            fontSize: 10.5,
            padding: "3px 9px",
            borderRadius: 999,
            border: `1px solid ${t.line}`,
            background: t.panel,
            color: colorFor(avg),
            fontFamily: MONO,
          }}
        >
          {verdict(avg)}
        </span>
      </div>

      <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
        {rows.map((r, ri) => {
          const preview = hover && hover.r === ri ? hover.d + 1 : r.score;
          const c = colorFor(preview);
          return (
            <div key={r.label}>
              <div style={{ display: "flex", alignItems: "baseline" }}>
                <span style={{ fontSize: 12, fontWeight: 500 }}>{r.label}</span>
                <span style={{ fontSize: 10.5, color: t.muted, marginLeft: 8 }}>{r.hint}</span>
                <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 11, color: c, fontVariantNumeric: "tabular-nums" }}>
                  {preview}/10
                </span>
              </div>
              <div style={{ display: "flex", gap: 6, marginTop: 6 }} onMouseLeave={() => setHover(null)}>
                {Array.from({ length: 10 }, (_, d) => {
                  const on = d < preview;
                  return (
                    <button
                      key={d}
                      aria-label={`Set ${r.label} to ${d + 1}`}
                      onMouseEnter={() => setHover({ r: ri, d })}
                      onClick={() => setRows((p) => p.map((x, i) => (i === ri ? { ...x, score: d + 1 } : x)))}
                      style={{
                        flex: 1,
                        aspectRatio: "1 / 1",
                        maxWidth: 24,
                        padding: 0,
                        borderRadius: 999,
                        border: on ? "none" : `1.5px solid ${t.line}`,
                        background: on ? c : "transparent",
                        cursor: "pointer",
                        transform: hover && hover.r === ri && hover.d === d ? "scale(1.15)" : "scale(1)",
                        transition: "transform 0.12s ease, background 0.15s ease",
                      }}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 14, paddingTop: 10, borderTop: `1px solid ${t.line}`, fontSize: 10.5, color: t.muted }}>
        Lowest: <span style={{ color: t.ink2 }}>{[...rows].sort((a, b) => a.score - b.score)[0].label}</span> · click a dot to re-score
      </div>
    </div>
  );
}
